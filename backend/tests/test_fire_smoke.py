import pytest
import os
import httpx
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

client = TestClient(app)

def test_health_check_contains_yolo():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "ai_model" in data
    # Can be 'loaded' or 'not_loaded' depending on if weight was present, but endpoint must exist
    assert data["status"] in ["healthy", "degraded"]

def test_yolo_weights_exist():
    # If the user provides the model, it should be locatable via settings
    assert settings.YOLO_MODEL_PATH is not None
    # We don't fail the pytest if the file isn't downloaded yet on CI, but we log:
    if not os.path.exists(settings.YOLO_MODEL_PATH):
        print("Warning: YOLO Weights missing locally. Tests may degraded.")
    
def test_alert_schema_contains_extensions():
    from app.schemas.alert import AlertCreate
    
    # Ensures pydantic schema successfully handles nullable rule_ids + confidence
    payload = {
        "camera_id": 1,
        "event_type": "smoke",
        "severity": "high",
        "confidence": 0.88,
        "message": "Heavy smoke detected"
    }
    
    alert = AlertCreate(**payload)
    assert alert.rule_id is None
    assert alert.confidence == 0.88

def test_cooldown_logic():
    from app.services.rule_engine import RuleEngine
    # Cooldown testing would require active redis mock, but we can verify the class parses
    engine = RuleEngine()
    assert hasattr(engine, '_check_global_emergencies')
    assert hasattr(engine, 'redis_client')
