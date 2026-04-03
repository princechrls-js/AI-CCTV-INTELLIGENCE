"""
frame_worker.py
---------------------
Main continuous processing loop for a single camera feed.

Flow per iteration:
    1. Read frame from stream
    2. Run YOLO + ByteTrack tracking (single pass)
    3. Fetch active rules for this camera
    4. Evaluate Global Emergency (fire/smoke) and DB local rules against tracked objects
    5. If events triggered → save alert + snapshot + push WhatsApp + broadcast WS
    6. Loop safely with exception recovery
"""

import asyncio
import logging
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.models.rule import Rule
from app.services.stream_service import StreamService
from app.services.tracking_service import TrackingService
from app.services.rule_engine import RuleEngine
from app.services.alert_service import AlertService

logger = logging.getLogger("AI_CCTV_BACKEND")

# Shared services – instantiated ONCE, reused across all camera workers.
# The TrackingService internally loads YOLO + ByteTrack.
tracking_service = TrackingService()
rule_engine = RuleEngine()
alert_service = AlertService()


async def get_active_rules(camera_id: int) -> list[dict]:
    """Fetch active rules for a specific camera from the database."""
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(Rule).filter(Rule.camera_id == camera_id, Rule.is_active == True)
        )
        rules = result.scalars().all()
        return [
            {
                "id": r.id,
                "rule_type": r.rule_type,
                "config_json": r.config_json,
                "severity": r.severity,
            }
            for r in rules
        ]


async def get_camera_object(camera_id: int):
    """Fetch camera metadata from the database."""
    from app.models.camera import Camera
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Camera).filter(Camera.id == camera_id))
        return result.scalars().first()


async def camera_worker_loop(camera_id: int, rtsp_url: str):
    """
    Continuous processing loop for one camera.
    """
    logger.info(f"[Camera {camera_id}] Worker started for {rtsp_url}")
    
    # Pre-fetch camera details for alert context
    camera = await get_camera_object(camera_id)
    camera_name = camera.name if camera else f"Cam_{camera_id}"
    
    stream_service = StreamService(camera_id, rtsp_url)
    stream_service.connect()

    # Frame skip counter – process every Nth frame to reduce load
    frame_skip = 2  
    frame_count = 0

    try:
        while True:
            await asyncio.sleep(0.001)

            frame = stream_service.read_frame()
            if frame is None:
                await asyncio.sleep(2)
                continue

            frame_count += 1
            if frame_count % frame_skip != 0:
                continue

            # ── Detection + Tracking ────────────────────────────────────
            loop = asyncio.get_event_loop()
            tracked_objects = await loop.run_in_executor(
                None, tracking_service.track, frame
            )

            if not tracked_objects:
                continue

            # ── Rule evaluation + Fire/Smoke ──────────────────────────────
            active_rules = await get_active_rules(camera_id)
            
            triggered_events = rule_engine.evaluate(
                camera_id=camera_id,
                camera_name=camera_name,
                frame=frame,
                tracked_objects=tracked_objects,
                rules=active_rules,
            )

            # ── Alert dispatch ───────────────────────────────────────────
            if triggered_events:
                async with AsyncSessionLocal() as db:
                    for event in triggered_events:
                        await alert_service.handle_event(event, frame, db, camera)

    except asyncio.CancelledError:
        logger.info(f"[Camera {camera_id}] Worker cleanly cancelled.")
        raise
    except Exception as e:
        logger.error(f"[Camera {camera_id}] Worker crashed: {e}", exc_info=True)
        raise
    finally:
        stream_service.release()
        logger.info(f"[Camera {camera_id}] Worker stopped, stream released.")
