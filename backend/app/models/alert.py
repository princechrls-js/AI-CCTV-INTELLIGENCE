from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    rule_id = Column(Integer, ForeignKey("rules.id"), nullable=True) # Gracefully nullable for global emergency alerts
    event_type = Column(String, nullable=False)
    message = Column(String)
    severity = Column(String)
    confidence = Column(Float, nullable=True)
    snapshot_path = Column(String)
    clip_path = Column(String)
    object_id = Column(Integer)
    whatsapp_status = Column(String, nullable=True)
    whatsapp_message_id = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    camera = relationship("Camera", back_populates="alerts")
    rule = relationship("Rule", back_populates="alerts")
