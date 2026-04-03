import unittest
import json
import logging
from unittest.mock import MagicMock, AsyncMock

# Mocking core components before imports to avoid side effects
import sys
from types import ModuleType

# Mock redis
mock_redis = ModuleType('redis')
mock_redis.from_url = MagicMock()
sys.modules['redis'] = mock_redis

# Mock app.core.config
mock_config = ModuleType('app.core.config')
class Settings:
    FIRE_CONFIDENCE_THRESHOLD = 0.75
    SMOKE_CONFIDENCE_THRESHOLD = 0.70
    ALERT_COOLDOWN_SECONDS = 20
    REDIS_URL = "redis://localhost:6379/0"
    SNAPSHOT_DIR = "app/static/snapshots"
settings = Settings()
mock_config.settings = settings
sys.modules['app.core.config'] = mock_config

# Import our RuleEngine after mocking
from app.services.rule_engine import RuleEngine

class TestFireSmokePipeline(unittest.TestCase):
    def setUp(self):
        self.engine = RuleEngine()
        # Mock redis client inside engine
        self.engine.redis_client = MagicMock()

    def test_threshold_filtering(self):
        """Verify that fire and smoke are only triggered above threshold."""
        camera_id = 1
        camera_name = "Test Cam"
        
        # 1. Fire below threshold (0.60 < 0.75)
        tracked_objects = [{"class_name": "fire", "confidence": 0.60, "track_id": 101}]
        events = self.engine._check_global_emergencies(camera_id, camera_name, tracked_objects)
        self.assertEqual(len(events), 0, "Fire below 0.75 should not trigger alert.")

        # 2. Fire at threshold (0.80 >= 0.75)
        self.engine.redis_client.exists.return_value = False
        tracked_objects = [{"class_name": "fire", "confidence": 0.80, "track_id": 102}]
        events = self.engine._check_global_emergencies(camera_id, camera_name, tracked_objects)
        self.assertEqual(len(events), 1, "Fire at 0.80 should trigger alert.")
        self.assertEqual(events[0]['event_type'], 'fire')
        self.assertEqual(events[0]['severity'], 'critical')

    def test_class_normalization(self):
        """Verify that 'Fire' and 'Smoke' (capitalized) are normalized correctly."""
        camera_id = 1
        camera_name = "Test Cam"
        self.engine.redis_client.exists.return_value = False
        
        tracked_objects = [{"class_name": "Fire", "confidence": 0.90, "track_id": 103}]
        events = self.engine._check_global_emergencies(camera_id, camera_name, tracked_objects)
        self.assertEqual(len(events), 1, "Capitalized 'Fire' should be normalized and detected.")
        self.assertEqual(events[0]['event_type'], 'fire', "Event type should be lowercase 'fire'.")

    def test_cooldown_behavior(self):
        """Verify that Redis cooldown prevents duplicate alerts."""
        camera_id = 1
        camera_name = "Test Cam"
        
        # Mock Redis: key exists (cooldown active)
        self.engine.redis_client.exists.return_value = True
        tracked_objects = [{"class_name": "fire", "confidence": 0.95, "track_id": 104}]
        events = self.engine._check_global_emergencies(camera_id, camera_name, tracked_objects)
        self.assertEqual(len(events), 0, "Alert should be skipped if cooldown is active.")

    def test_alert_message_format(self):
        """Verify the message string includes the camera name."""
        camera_id = 2
        camera_name = "Warehouse East"
        self.engine.redis_client.exists.return_value = False
        
        tracked_objects = [{"class_name": "smoke", "confidence": 0.85, "track_id": 105}]
        events = self.engine._check_global_emergencies(camera_id, camera_name, tracked_objects)
        self.assertIn("Warehouse East", events[0]['message'], "Camera name should be in alert message.")
        self.assertEqual(events[0]['event_type'], 'smoke')
        self.assertEqual(events[0]['severity'], 'high')

if __name__ == '__main__':
    unittest.main()
