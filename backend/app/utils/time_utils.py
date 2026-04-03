from datetime import datetime, timezone

def get_current_utc_timestamp() -> str:
    """Returns current ISO 8601 formatted timestamp in UTC"""
    return datetime.now(timezone.utc).isoformat()

def parse_iso_timestamp(timestamp_str: str) -> datetime:
    """Parses ISO 8601 string to datetime object"""
    return datetime.fromisoformat(timestamp_str.replace("Z", "+00:00"))
