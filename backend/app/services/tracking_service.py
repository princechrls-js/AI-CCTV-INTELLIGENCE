"""
tracking_service.py
---------------------
Uses the Ultralytics built-in ByteTrack tracker via model.track().
This gives us persistent object IDs across frames without needing
a separate third-party tracking library.

Output format per tracked object:
    {
        "track_id": int,
        "class_name": str,
        "confidence": float,
        "bbox": [x1, y1, x2, y2],
        "centroid": [cx, cy]
    }
"""

import logging
import torch
from ultralytics import YOLO
from app.core.config import settings

logger = logging.getLogger("AI_CCTV_BACKEND")


class TrackingService:
    """
    Wraps YOLO + ByteTrack in a single .track() call.
    
    Because ultralytics combines detection AND tracking in model.track(),
    this service owns the YOLO model and provides tracked results directly.
    The separate DetectionService is still available for detection-only use
    cases (snapshots, one-off analysis, etc.).
    """

    def __init__(self, model_path: str = None, confidence: float = None):
        self.model_path = model_path or settings.YOLO_MODEL_PATH
        self.confidence = confidence if confidence is not None else settings.YOLO_CONFIDENCE
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = self._load_model()
        self._names: dict = self.model.names

    def _load_model(self) -> YOLO:
        logger.info(f"Loading YOLO tracking model '{self.model_path}' on {self.device} ...")
        model = YOLO(self.model_path)
        model.to(self.device)
        logger.info("YOLO tracking model loaded successfully.")
        return model

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def track(self, frame, persist: bool = True) -> list[dict]:
        """
        Run detection + ByteTrack tracking on a single frame.

        Parameters
        ----------
        frame : np.ndarray
            Raw BGR frame from OpenCV.
        persist : bool
            If True, tracking state persists across sequential calls
            (required for continuous video streams).

        Returns
        -------
        list[dict]
            Tracked objects with persistent IDs and centroids.
        """
        results = self.model.track(
            frame,
            conf=self.confidence,
            persist=persist,
            tracker="bytetrack.yaml",
            verbose=False,
        )

        tracked_objects: list[dict] = []

        for result in results:
            boxes = result.boxes
            if boxes is None or boxes.id is None:
                continue

            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                # Support global emergency classes directly passing through tracking 
                # (even if ByteTrack ID assignment fails, they are still detections)
                track_id = int(box.id[0]) if box.id is not None else -1
                class_name = self._names.get(cls_id, f"class_{cls_id}").lower()

                # Centroid
                cx = int((x1 + x2) / 2)
                cy = int((y1 + y2) / 2)
                
                # Check if it's fire or smoke or standard target
                if class_name in ["fire", "smoke"] or conf >= self.confidence:
                    tracked_objects.append({
                        "track_id": track_id,
                        "class_name": class_name,
                        "confidence": round(conf, 4),
                        "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                        "centroid": [cx, cy],
                    })

        return tracked_objects

    @property
    def is_loaded(self) -> bool:
        return self.model is not None
