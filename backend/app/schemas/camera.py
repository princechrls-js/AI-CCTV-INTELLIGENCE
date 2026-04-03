from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class CameraBase(BaseModel):
    name: str
    location: Optional[str] = None
    rtsp_url: str
    status: Optional[str] = "offline"
    is_active: Optional[bool] = True

class CameraCreate(CameraBase):
    pass

class CameraUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    rtsp_url: Optional[str] = None
    status: Optional[str] = None
    is_active: Optional[bool] = None

class CameraInDBBase(CameraBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class CameraResponse(CameraInDBBase):
    pass
