from fastapi import APIRouter

from app.api.routes import auth, cameras, rules, alerts, health, websocket

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(cameras.router, prefix="/cameras", tags=["cameras"])
api_router.include_router(rules.router, prefix="/rules", tags=["rules"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["alerts"])
# WebSocket router will be added in main.py separately since it's under /ws and not /api
