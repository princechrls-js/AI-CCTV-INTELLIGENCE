import asyncio
import logging
import sys
from datetime import datetime

# Set up logging to see what's happening
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger("MOCK_TRIGGER")

async def trigger_mock():
    logger.info("Initializing Mock Alert Trigger...")
    
    try:
        from app.services.whatsapp_notification_service import whatsapp_service
        from app.core.config import settings
        
        # Verify credentials in logs (partially masked)
        sid = settings.TWILIO_ACCOUNT_SID
        if not sid:
            logger.error("TWILIO_ACCOUNT_SID is missing in .env!")
            return
            
        logger.info(f"Using Twilio SID: {sid[:6]}...{sid[-4:]}")
        logger.info(f"Sending from: {settings.TWILIO_WHATSAPP_FROM}")
        logger.info(f"Sending to: {settings.TWILIO_WHATSAPP_RECIPIENTS}")

        # Trigger the alert
        result = await whatsapp_service.send_emergency_alert(
            camera_name="Warehouse Cam 1 (Mock)",
            camera_location="East Entrance",
            event_type="fire",
            severity="critical",
            timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        )
        
        if result["status"] == "sent":
            logger.info("✅ SUCCESS! Mock alert sent via Twilio.")
            logger.info(f"Message SID: {result['message_id']}")
        elif result["status"] == "partially_failed":
            logger.warning("⚠️ PARTIAL SUCCESS: Some recipients failed.")
            for detail in result["details"]:
                logger.info(f" - {detail}")
        else:
            logger.error("❌ FAILED: Alert could not be sent.")
            logger.error(f"Details: {result}")
            
    except Exception as e:
        logger.error(f"Error during mock trigger: {e}", exc_info=True)

if __name__ == "__main__":
    asyncio.run(trigger_mock())
