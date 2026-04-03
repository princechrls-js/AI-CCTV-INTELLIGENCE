import logging
import json
import redis
import asyncio
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.alert import Alert
from app.services.snapshot_service import save_snapshot
from app.services.websocket_manager import manager

logger = logging.getLogger("AI_CCTV_BACKEND")

class AlertService:
    def __init__(self):
        # Create a sync redis client for simple caching
        # We could use aioredis, but standard redis block is often fast enough for simple flags, 
        # though async is preferred. Using standard redis for simplicity in placeholder.
        self.redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

    async def handle_event(self, event: dict, frame, db: AsyncSession, camera):
        """
        Receive triggered events, save alert, take snapshot, push WhatsApp + WS.
        """
        camera_id = camera.id
        camera_name = camera.name
        camera_location = camera.location if hasattr(camera, 'location') else "Unknown"
        rule_id = event.get('rule_id')
        object_id = event.get('object_id')
        event_type = event['event_type']
        
        # Dispatch logic – process new alert
        logger.info(f"Generating Alert: {event['message']} for camera {camera_name}")
        
        # 1. Save Snapshot
        snapshot_path = None
        if frame is not None:
            snapshot_path = save_snapshot(frame, camera_id, event_type, event.get('bbox'))
            
        # 2. Create Alert Model Instance
        new_alert = Alert(
            camera_id=camera_id,
            rule_id=rule_id,
            event_type=event_type,
            message=event['message'],
            severity=event['severity'],
            confidence=event.get('confidence'),
            snapshot_path=snapshot_path,
            object_id=object_id
        )
        
        # 3. Dispatch WhatsApp Notification for Fire/Smoke
        if event_type in ['fire', 'smoke']:
            from app.services.whatsapp_notification_service import whatsapp_service
            wa_result = await whatsapp_service.send_emergency_alert(
                camera_name=camera_name,
                camera_location=camera_location,
                event_type=event_type,
                severity=event['severity'],
                timestamp=datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            )
            new_alert.whatsapp_status = wa_result["status"]
            new_alert.whatsapp_message_id = wa_result["message_id"]
        
        # 4. Save to Database
        try:
            db.add(new_alert)
            await db.commit()
            await db.refresh(new_alert)
        except Exception as e:
            logger.error(f"Failed to save alert to DB: {e}")
            await db.rollback()
            return None
        
        # 5. Broadcast via WebSockets
        ws_payload = {
            "alert_id": new_alert.id,
            "camera_id": camera_id,
            "event_type": event_type,
            "severity": event['severity'],
            "message": new_alert.message,
            "confidence": new_alert.confidence,
            "snapshot_path": new_alert.snapshot_path,
            "whatsapp_status": new_alert.whatsapp_status,
            "created_at": new_alert.created_at.isoformat() if new_alert.created_at else datetime.utcnow().isoformat()
        }
        await manager.broadcast(json.dumps(ws_payload))
        
        return new_alert
