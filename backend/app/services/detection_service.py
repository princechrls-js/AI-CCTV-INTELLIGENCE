"""
detection_service.py
---------------------
Loads a YOLOv8 model ONCE at startup and exposes a detect() method
that accepts a raw OpenCV frame and returns standardized detections.

Output format per detection:
    {"class_name": str, "confidence": float, "bbox": [x1, y1, x2, y2]}
"""

import logging
import torch
from ultralytics import YOLO
from app.core.config import settings

logger = logging.getLogger("AI_CCTV_BACKEND")


class DetectionService:
    """Singleton-style YOLO wrapper.  Instantiate once, reuse everywhere."""

    def __init__(self, model_path: str = None, confidence: float = None):
        self.model_path = model_path or settings.YOLO_MODEL_PATH
        self.confidence = confidence if confidence is not None else settings.YOLO_CONFIDENCE
        self.device = self._select_device()
        self.model = self._load_model()
        
        # Cache the class-name map
        self._names: dict = self.model.names  # {0: 'person', ...}
        
        # Validate that the model actually supports Fire and Smoke
        class_names_lower = [name.lower() for name in self._names.values()]
        self.can_detect_emergency = "fire" in class_names_lower and "smoke" in class_names_lower
        
        if not self.can_detect_emergency:
            logger.warning(f"Detection weights '{self.model_path}' missing 'fire'/'smoke' classes. Emergency alerts will be disabled.")
        else:
            logger.info("YOLO Fire/Smoke pre-requisite classes verified successfully.")

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------
    def _select_device(self) -> str:
        """Pick CUDA GPU if available, otherwise fall back to CPU."""
        if torch.cuda.is_available():
            device = "cuda"
            logger.info(f"CUDA GPU detected: {torch.cuda.get_device_name(0)}")
        else:
            device = "cpu"
            logger.info("No CUDA GPU detected – using CPU for inference.")
        return device

    def _load_model(self) -> YOLO:
        """Load model weights (downloads automatically if not present)."""
        logger.info(f"Loading YOLO model '{self.model_path}' on {self.device} ...")
        model = YOLO(self.model_path)
        model.to(self.device)
        logger.info("YOLO model loaded successfully.")
        return model

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def detect(self, frame) -> list[dict]:
        """
        Run inference on a single frame. ONLY returns Fire and Smoke detections.
        """
        # Run inference
        results = self.model(frame, conf=0.1, verbose=False)
        detections: list[dict] = []

        for result in results:
            boxes = result.boxes
            if boxes is None:
                continue

            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                conf = float(box.conf[0])
                cls_id = int(box.cls[0])
                
                # Normalize class name to lowercase
                raw_class_name = self._names.get(cls_id, f"class_{cls_id}")
                class_name = raw_class_name.lower()

                # ONLY process 'fire' and 'smoke' classes as requested
                if class_name in ["fire", "smoke"]:
                    detections.append({
                        "class_name": class_name,
                        "confidence": round(conf, 4),
                        "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                    })

        return detections

    @property
    def is_loaded(self) -> bool:
        return self.model is not None
