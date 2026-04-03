"""
health.py
---------------------
Health check endpoint that verifies:
    - Application status
    - Database connectivity (PostgreSQL)
    - Redis connectivity
    - AI model loaded status
"""

import asyncio
import redis.asyncio as redis
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from app.core.database import get_db
from app.core.config import settings

router = APIRouter()


@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)):
    """Comprehensive system health check."""

    # 1. Database
    db_status = "ok"
    try:
        await db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"error: {str(e)}"

    # 2. Redis
    redis_status = "ok"
    try:
        r = redis.from_url(settings.REDIS_URL, decode_responses=True)
        await asyncio.wait_for(r.ping(), timeout=2.0)
        await r.close()
    except Exception as e:
        redis_status = f"error: {str(e)}"

    # 3. AI Model (Global Tracking Service)
    model_status = "not_loaded"
    try:
        from app.workers.frame_worker import tracking_service
        if tracking_service.is_loaded:
            model_status = f"loaded ({tracking_service.model_path})"
        else:
            model_status = "error_not_loaded"
    except Exception as e:
        model_status = f"import_error: {str(e)}"

    overall = "healthy" if (db_status == "ok" and redis_status == "ok" and "loaded" in model_status) else "degraded"

    return {
        "status": overall,
        "version": settings.VERSION,
        "database": db_status,
        "redis": redis_status,
        "ai_model": model_status,
        "uptime": "not_implemented" # Placeholder for future uptime tracking
    }
