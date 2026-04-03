import os
import cv2
import uuid
import logging
from datetime import datetime
from app.core.config import settings

logger = logging.getLogger("AI_CCTV_BACKEND")

def save_snapshot(frame, camera_id: int, event_type: str, bbox=None) -> str:
    """
    Save alert frame as image, optionally drawing bounding box.
    Returns the relative path.
    """
    # Ensure SNAPSHOT_DIR exists
    os.makedirs(settings.SNAPSHOT_DIR, exist_ok=True)
    
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    # Filename format: cam_{camera_id}_{event_type}_{timestamp}.jpg
    filename = f"cam_{camera_id}_{event_type}_{timestamp}_{uuid.uuid4().hex[:6]}.jpg"
    filepath = os.path.join(settings.SNAPSHOT_DIR, filename)
    
    # Optional: Draw bbox if provided
    img_to_save = frame.copy()
    if bbox:
        try:
            x1, y1, x2, y2 = [int(v) for v in bbox]
            cv2.rectangle(img_to_save, (x1, y1), (x2, y2), (0, 0, 255), 2)
        except Exception:
            pass
        
    try:
        cv2.imwrite(filepath, img_to_save)
        # Return relative path for web access (assuming static mount)
        return f"static/snapshots/{filename}"
    except Exception as e:
        logger.error(f"Failed to save snapshot: {e}")
        return None
