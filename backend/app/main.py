from fastapi import FastAPI
# Force reload for env variables
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.core.config import settings
from app.core.database import engine, Base
from app.api import api_router
from app.api.routes import websocket

from app.services.detection_service import DetectionService
from app.services.camera_runtime_manager import runtime_manager

logger = logging.getLogger("AI_CCTV_BACKEND")

async def init_db():
    async with engine.begin() as conn:
        # In production, use Alembic for migrations instead of create_all
        await conn.run_sync(Base.metadata.create_all)

async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting AI CCTV Intelligence Backend")
    try:
        await init_db()
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
    
    # Pre-load shared YOLO Model into GPU on startup
    logger.info("Initializing Global AI Detection Service")
    try:
        # This automatically invokes the singleton weights caching
        detection_service = DetectionService()
    except Exception as e:
        logger.error(f"Failed to initialize detection service: {e}")
    
    # In a full deployment, automatically trigger active cameras
    logger.info("Camera Runtime Manager initialized")
    
    yield
    # Shutdown
    logger.info("Shutting down AI CCTV Intelligence Backend")
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS Rules
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # configure for prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(api_router, prefix=settings.API_V1_STR)

# Include WebSockets (usually at root level or specific ws prefix)
app.include_router(websocket.router, prefix="/ws", tags=["websocket"])
