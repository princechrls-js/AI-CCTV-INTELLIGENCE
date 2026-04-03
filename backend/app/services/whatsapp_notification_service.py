import logging
from typing import Dict, Any, List
from twilio.rest import Client
from app.core.config import settings

logger = logging.getLogger("AI_CCTV_BACKEND")

class WhatsAppNotificationService:
    def __init__(self):
        self.account_sid = settings.TWILIO_ACCOUNT_SID
        self.auth_token = settings.TWILIO_AUTH_TOKEN
        self.whatsapp_from = settings.TWILIO_WHATSAPP_FROM
        
        # Parse recipients from comma-separated string
        raw_recipients = settings.TWILIO_WHATSAPP_RECIPIENTS or ""
        self.recipients = [r.strip() for r in raw_recipients.split(",") if r.strip()]
        
        self.client = None
        if self.account_sid and self.auth_token:
            try:
                self.client = Client(self.account_sid, self.auth_token)
            except Exception as e:
                logger.error(f"Failed to initialize Twilio client: {e}")

    async def send_emergency_alert(self, 
                                   camera_name: str,
                                   camera_location: str,
                                   event_type: str, 
                                   severity: str, 
                                   timestamp: str) -> Dict[str, Any]:
        """
        Broadcasts an emergency alert message to all configured WhatsApp recipients using Twilio.
        """
        if not self.client or not self.recipients:
            logger.warning("Twilio WhatsApp integration is not fully configured. Skipping broadcast.")
            return {"status": "skipped", "message_id": None}

        # Human-readable emergency message body
        message_body = (
            f"🚨 *CCTV Emergency Alert*\n\n"
            f"*Type:* {event_type.capitalize()}\n"
            f"*Camera:* {camera_name}\n"
            f"*Location:* {camera_location}\n"
            f"*Severity:* {severity.upper()}\n"
            f"*Time:* {timestamp}"
        )

        results = []
        all_success = True
        last_message_id = None

        for recipient in self.recipients:
            try:
                logger.info(f"Dispatching Twilio WhatsApp alert to {recipient} ...")
                message = self.client.messages.create(
                    body=message_body,
                    from_=self.whatsapp_from,
                    to=recipient
                )
                last_message_id = message.sid
                results.append({"to": recipient, "status": "sent", "sid": message.sid})
            except Exception as e:
                logger.error(f"Twilio delivery failed for {recipient}: {e}")
                results.append({"to": recipient, "status": "failed", "error": str(e)})
                all_success = False

        status = "sent" if all_success else "partially_failed"
        if not any(r["status"] == "sent" for r in results):
            status = "failed"

        return {
            "status": status,
            "message_id": last_message_id,
            "details": results
        }

whatsapp_service = WhatsAppNotificationService()
