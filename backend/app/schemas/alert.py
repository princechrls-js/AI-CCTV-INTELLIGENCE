from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class AlertBase(BaseModel):
    event_type: str
    message: Optional[str] = None
    severity: Optional[str] = None
    confidence: Optional[float] = None
    snapshot_path: Optional[str] = None
    clip_path: Optional[str] = None
    object_id: Optional[int] = None
    whatsapp_status: Optional[str] = None
    whatsapp_message_id: Optional[str] = None

class AlertCreate(AlertBase):
    camera_id: int
    rule_id: Optional[int] = None

class AlertInDBBase(AlertBase):
    id: int
    camera_id: int
    rule_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AlertResponse(AlertInDBBase):
    pass
