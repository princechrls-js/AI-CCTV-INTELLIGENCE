import asyncio
import logging
from app.workers.frame_worker import camera_worker_loop

logger = logging.getLogger("AI_CCTV_BACKEND")

class CameraRuntimeManager:
    def __init__(self):
        """
        Maintains active runtime workers for cameras.
        Starts worker when activated, stops when disabled, restarts on crash.
        """
        self.workers = {} # map of camera_id to asyncio Task

    async def start_camera_worker(self, camera_id: int, rtsp_url: str):
        if camera_id in self.workers and not self.workers[camera_id].done():
            logger.info(f"Worker for camera {camera_id} is already running.")
            return
            
        logger.info(f"Starting worker for camera {camera_id}")
        task = asyncio.create_task(self._worker_wrapper(camera_id, rtsp_url))
        self.workers[camera_id] = task

    async def stop_camera_worker(self, camera_id: int):
        if camera_id in self.workers:
            logger.info(f"Stopping worker for camera {camera_id}")
            task = self.workers[camera_id]
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass
            del self.workers[camera_id]

    async def _worker_wrapper(self, camera_id: int, rtsp_url: str):
        """Wrapper to handle worker crash / restart logic"""
        while True:
            try:
                await camera_worker_loop(camera_id, rtsp_url)
            except asyncio.CancelledError:
                logger.info(f"Worker {camera_id} cleanly cancelled.")
                break
            except Exception as e:
                logger.error(f"Worker {camera_id} crashed with error: {e}. Restarting in 5s...")
                await asyncio.sleep(5)

runtime_manager = CameraRuntimeManager()
