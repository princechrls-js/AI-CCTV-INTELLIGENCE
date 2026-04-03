"""
rule_engine.py
---------------------
Evaluates active security rules against tracked objects each frame.

Supported rule types:
    - intrusion   : triggers when a tracked object's centroid enters a polygon zone
    - line_cross  : triggers when a tracked object's centroid crosses a boundary line
    - crowd       : triggers when the count of target-class objects exceeds a threshold

The engine maintains an internal memory of previous centroids (keyed by
camera_id + track_id) so that line-crossing detection can compare the
current position against the last known position.

It also evaluates global Emergency rules (Fire/Smoke) independently of localized rules.
"""

import logging
import redis
from collections import defaultdict
from app.utils.geometry_utils import is_point_in_polygon, is_line_crossed
from app.core.config import settings

logger = logging.getLogger("AI_CCTV_BACKEND")


class RuleEngine:
    def __init__(self):
        # Memory: {(camera_id, track_id): [cx, cy]}
        # Stores the PREVIOUS centroid for each tracked object per camera
        self._prev_centroids: dict[tuple[int, int], list[int]] = {}
        # Simple redis client for cooldowns
        self.redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)

    def evaluate(self, camera_id: int, camera_name: str, frame, tracked_objects: list, rules: list) -> list:
        """
        Evaluate all active rules against the current frame's tracked objects.
        Also evaluates global emergency detections (fire, smoke) using raw detections.

        Returns a list of triggered event dicts.
        """
        triggered_events: list[dict] = []
        
        # 1. Evaluate Globally Critical AI rules (Fire/Smoke) directly from raw detections
        emergency_events = self._check_global_emergencies(camera_id, camera_name, tracked_objects)
        triggered_events.extend(emergency_events)

        # 2. Evaluate Local DB Rules
        for rule in rules:
            rule_type = rule.get("rule_type")
            config = rule.get("config_json", {})
            target_class = config.get("target_class", "person")

            # Filter objects matching the rule's target class
            targets = [obj for obj in tracked_objects if obj["class_name"] == target_class]
            if not targets and rule_type != "crowd":
                continue

            if rule_type == "intrusion":
                events = self._check_intrusion(camera_id, rule, targets, config)
                triggered_events.extend(events)
            elif rule_type == "line_cross":
                events = self._check_line_cross(camera_id, rule, targets, config)
                triggered_events.extend(events)
            elif rule_type == "crowd":
                events = self._check_crowd(camera_id, rule, targets, config)
                triggered_events.extend(events)

        # Update centroid memory AFTER evaluation so that next frame can compare
        self._update_centroid_memory(camera_id, tracked_objects)

        return triggered_events

    # ------------------------------------------------------------------
    # Emergency Fire/Smoke Detection
    # ------------------------------------------------------------------
    def _check_global_emergencies(self, camera_id: int, camera_name: str, targets: list) -> list:
        events = []
        for obj in targets:
            name = obj.get("class_name", "").lower()
            conf = obj.get("confidence", 0.0)
            
            # Identify emergency type and check confidence thresholds
            if name == "fire" and conf >= settings.FIRE_CONFIDENCE_THRESHOLD:
                severity = "critical"
            elif name == "smoke" and conf >= settings.SMOKE_CONFIDENCE_THRESHOLD:
                severity = "high"
            else:
                continue

            # Cooldown check: cctv:cooldown:{camera_id}:{event_type}
            cache_key = f"cctv:cooldown:{camera_id}:{name}"
            try:
                if self.redis_client.exists(cache_key):
                    continue
                # Set the cooldown to prevent alert flooding
                self.redis_client.setex(cache_key, settings.ALERT_COOLDOWN_SECONDS, "1")
            except Exception as e:
                logger.warning(f"Redis cooldown check failed: {e}")

            # Emplace structure
            events.append({
                "camera_id": camera_id,
                "camera_name": camera_name,
                "rule_id": None, 
                "event_type": name,
                "severity": severity,
                "confidence": conf,
                "message": f"{name.capitalize()} detected on camera {camera_name}",
                "object_id": obj.get("track_id", None),
                "bbox": obj.get("bbox", None),
            })
            
        return events

    # ------------------------------------------------------------------
    # Intrusion (Point-in-Polygon)
    # ------------------------------------------------------------------
    def _check_intrusion(self, camera_id, rule, targets, config):
        events = []
        zone = config.get("zone", [])  # [[x,y], [x,y], ...]

        for obj in targets:
            centroid = obj["centroid"]
            if is_point_in_polygon(centroid, zone):
                events.append({
                    "camera_id": camera_id,
                    "rule_id": rule["id"],
                    "event_type": "intrusion",
                    "severity": rule.get("severity", "high"),
                    "message": f"{obj['class_name'].capitalize()} entered restricted zone",
                    "object_id": obj["track_id"],
                    "bbox": obj["bbox"],
                })
        return events

    # ------------------------------------------------------------------
    # Line Crossing (requires previous centroid memory)
    # ------------------------------------------------------------------
    def _check_line_cross(self, camera_id, rule, targets, config):
        events = []
        line = config.get("line", [])  # [[x1,y1], [x2,y2]]
        if not line or len(line) != 2:
            return events

        for obj in targets:
            track_id = obj["track_id"]
            current_centroid = obj["centroid"]
            key = (camera_id, track_id)

            previous_centroid = self._prev_centroids.get(key)
            if previous_centroid is None:
                # First time seeing this object – no crossing possible yet
                continue

            if is_line_crossed(line, current_centroid, previous_centroid):
                events.append({
                    "camera_id": camera_id,
                    "rule_id": rule["id"],
                    "event_type": "line_cross",
                    "severity": rule.get("severity", "medium"),
                    "message": f"{obj['class_name'].capitalize()} crossed boundary line",
                    "object_id": track_id,
                    "bbox": obj["bbox"],
                })
        return events

    # ------------------------------------------------------------------
    # Crowd Threshold
    # ------------------------------------------------------------------
    def _check_crowd(self, camera_id, rule, targets, config):
        events = []
        threshold = config.get("threshold", 10)

        if len(targets) >= threshold:
            events.append({
                "camera_id": camera_id,
                "rule_id": rule["id"],
                "event_type": "crowd",
                "severity": rule.get("severity", "medium"),
                "message": f"Crowd threshold exceeded ({len(targets)} >= {threshold})",
                "object_id": None,
                "bbox": None,
            })
        return events

    # ------------------------------------------------------------------
    # Internal: centroid memory management
    # ------------------------------------------------------------------
    def _update_centroid_memory(self, camera_id: int, tracked_objects: list):
        """Store each object's current centroid so the next frame can use it."""
        for obj in tracked_objects:
            key = (camera_id, obj["track_id"])
            self._prev_centroids[key] = obj["centroid"]

        # Garbage-collect stale entries (objects that disappeared)
        active_keys = {(camera_id, obj["track_id"]) for obj in tracked_objects}
        stale_keys = [k for k in self._prev_centroids if k[0] == camera_id and k not in active_keys]
        for k in stale_keys:
            del self._prev_centroids[k]
