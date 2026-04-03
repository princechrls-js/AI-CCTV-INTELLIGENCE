import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI CCTV Intelligence"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    YOLO_MODEL_PATH: str = "models/fire_smoke_best.pt"
    YOLO_CONFIDENCE: float = 0.40
    FIRE_CONFIDENCE_THRESHOLD: float = 0.75
    SMOKE_CONFIDENCE_THRESHOLD: float = 0.70
    SECRET_KEY: str = "replace_me_with_a_long_random_string_for_production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440 # 24 Hours
    
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/cctv_db"
    REDIS_URL: str = "redis://localhost:6379/0"
    ALERT_COOLDOWN_SECONDS: int = 20
    SUPABASE_URL: str | None = None
    SUPABASE_KEY: str | None = None
    SUPABASE_ANON_KEY: str | None = None
    
    SNAPSHOT_DIR: str = "app/static/snapshots"
    CLIP_DIR: str = "app/static/clips"
    
    # Twilio Integration
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_WHATSAPP_FROM: str = "whatsapp:+14155238886"
    TWILIO_WHATSAPP_RECIPIENTS: str = ""
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"

settings = Settings()

# Ensure directories exist
os.makedirs(settings.SNAPSHOT_DIR, exist_ok=True)
os.makedirs(settings.CLIP_DIR, exist_ok=True)
