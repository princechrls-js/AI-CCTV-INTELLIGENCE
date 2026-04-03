from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class RuleBase(BaseModel):
    name: str
    rule_type: str
    config_json: Dict[str, Any]
    severity: Optional[str] = "medium"
    is_active: Optional[bool] = True

class RuleCreate(RuleBase):
    camera_id: int

class RuleUpdate(BaseModel):
    name: Optional[str] = None
    rule_type: Optional[str] = None
    config_json: Optional[Dict[str, Any]] = None
    severity: Optional[str] = None
    is_active: Optional[bool] = None

class RuleInDBBase(RuleBase):
    id: int
    camera_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class RuleResponse(RuleInDBBase):
    pass
