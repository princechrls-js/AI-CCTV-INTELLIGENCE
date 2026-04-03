import cv2
import time
import logging

logger = logging.getLogger("AI_CCTV_BACKEND")

class StreamService:
    def __init__(self, camera_id: int, rtsp_url: str):
        self.camera_id = camera_id
        self.rtsp_url = rtsp_url
        self.capture = None
        self._is_running = False

    def connect(self):
        """Open RTSP or webcam source"""
        logger.info(f"Connecting to stream {self.rtsp_url} for camera {self.camera_id}")
        self.capture = cv2.VideoCapture(self.rtsp_url)
        if not self.capture.isOpened():
            logger.error(f"Failed to open stream for camera {self.camera_id}")
            return False
        self._is_running = True
        return True

    def read_frame(self):
        """Read frames continuously with reconnect handling"""
        if not self._is_running or self.capture is None:
            if not self.connect():
                time.sleep(5) # Delay before next retry
                return None
                
        ret, frame = self.capture.read()
        if not ret:
            logger.warning(f"Stream lost for camera {self.camera_id}. Reconnecting...")
            self.release()
            return None
            
        return frame

    def release(self):
        """Safely release the stream"""
        self._is_running = False
        if self.capture:
            self.capture.release()
            self.capture = None
            logger.info(f"Released stream for camera {self.camera_id}")
