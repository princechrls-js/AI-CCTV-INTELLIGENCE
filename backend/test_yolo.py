import asyncio
import cv2
import numpy as np
from app.services.detection_service import DetectionService

async def test_yolo():
    print("Testing DetectionService...")
    try:
        ds = DetectionService()
        print(f"Model Loaded: {ds.is_loaded}")
        
        # Create a blank image
        frame = np.zeros((480, 640, 3), dtype=np.uint8)
        # Draw a white rectangle (as a mock object)
        cv2.rectangle(frame, (100, 100), (200, 200), (255, 255, 255), -1)
        
        detections = ds.detect(frame)
        print(f"Detections: {detections}")
        print("YOLO Verification Successful (No Crash, even if no objects detected in blank frame)")
    except Exception as e:
        print(f"YOLO Verification Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_yolo())
