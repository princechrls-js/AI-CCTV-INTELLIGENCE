# Real-Time AI CCTV Intelligence System

A production-grade backend for real-time intelligent surveillance, built with **FastAPI**, **PostgreSQL**, **Redis**, **YOLOv8**, and **ByteTrack**.

---

## Architecture

```
CCTV Camera / RTSP Feed
  → Stream Reader (OpenCV)
  → Frame Processor (Background Worker)
  → YOLOv8 Detection & Tracking
  → 🔥 Global Emergency Engine (Fire/Smoke)
  → Local Rules Engine (Intrusion / Line Cross / Crowd)
  → Alert Generator + Redis Cooldown
  → Snapshot Saver + 📱 WhatsApp Cloud API Dispatch
  → PostgreSQL Storage
  → WebSocket Push to Frontend
```

## Features

- **Real AI Inference** — Pretrained YOLOv8 object detection with automatic GPU/CPU selection
- **Emergency Detectors** 🔥 — Global Fire and Smoke validations that bypass traditional rules and dispatch immediately based on strict confidence thresholds.
- **WhatsApp Cloud API** 📱 — Direct `httpx` integration sending emergency templates to configured recipients.
- **ByteTrack Tracking** — Persistent object IDs across frames via `model.track()`
- **Local Rules Engine** — Point-in-polygon intrusion, line-crossing with centroid memory, crowd thresholds
- **Redis Cooldowns** — Prevents duplicate emergency/rule alerts by namespace locking for N seconds.
- **WebSocket Alerts** — Real-time push JSON notifications to connected frontend dashboards
- **Async Architecture** — Non-blocking FastAPI with `run_in_executor` for heavy inference
- **Multi-Camera Workers** — Each camera runs in its own asyncio Task with crash recovery
- **Docker Ready** — Single `docker-compose up` to bootstrap everything

## Tech Stack

| Component      | Technology                         |
|----------------|-------------------------------------|
| API Framework  | FastAPI                             |
| Database       | PostgreSQL + SQLAlchemy (async)     |
| Cache          | Redis                               |
| Detection      | Ultralytics YOLOv8                  |
| Tracking       | ByteTrack (built into Ultralytics)  |
| Geometry       | Shapely                             |
| Video I/O      | OpenCV                              |
| Auth           | JWT + bcrypt                        |
| Notifications  | Meta Cloud API (WhatsApp)           |
| Realtime       | WebSockets                         |
| Deployment     | Docker + Docker Compose             |

## Prerequisites

- **Docker & Docker Compose** (recommended)
- **Python 3.11+** (if running locally)
- **NVIDIA GPU + CUDA** (optional, for faster inference)

## Quick Start (Docker)

```bash
cp .env.example .env
docker-compose up --build
```

API docs → `http://localhost:8000/docs`

## Local Development

```bash
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux/Mac

pip install -r requirements.txt

# Start PostgreSQL and Redis (or use docker-compose for just those)
docker-compose up db redis -d

# Run the app
uvicorn app.main:app --reload
```

## 📱 Twilio WhatsApp Integration

The system uses Twilio to send real-time emergency notifications.

### Setup
1. Create a Twilio account and get your **Account SID** and **Auth Token**.
2. Set up the **Twilio Sandbox for WhatsApp** or a production WhatsApp number.
3. Add the following to your `.env` file:
   ```env
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
   TWILIO_WHATSAPP_RECIPIENTS=whatsapp:+919999999999,whatsapp:+918888888888
   ```

### Alert Format
When an emergency is detected, Twilio sends a message like:
🚨 **CCTV Emergency Alert**
**Type:** Fire
**Camera:** Warehouse Cam 1
**Location:** Main Gate
**Severity:** CRITICAL
**Time:** 2026-04-01 12:00:00

### Testing the Integration
You can run the simulated pipeline test:
```bash
python test_pipeline.py
```
This will verify the logic, although actual Twilio dispatch requires valid credentials in your `.env`.

## API Endpoints

### Auth
| Method | Endpoint              | Description       |
|--------|-----------------------|-------------------|
| POST   | `/api/auth/register`  | Register new user |
| POST   | `/api/auth/login`     | Login, get JWT    |
| GET    | `/api/auth/me`        | Current user info |

### Cameras
| Method | Endpoint                    | Description       |
|--------|-----------------------------|--------------------|
| GET    | `/api/cameras`              | List all cameras   |
| POST   | `/api/cameras`              | Add a camera       |
| PUT    | `/api/cameras/{camera_id}`  | Update a camera    |
| DELETE | `/api/cameras/{camera_id}`  | Delete a camera    |

### Rules
| Method | Endpoint                  | Description     |
|--------|---------------------------|-----------------|
| GET    | `/api/rules`              | List all rules  |
| POST   | `/api/rules`              | Create a rule   |
| PUT    | `/api/rules/{rule_id}`    | Update a rule   |
| DELETE | `/api/rules/{rule_id}`    | Delete a rule   |

### Alerts
| Method | Endpoint                  | Description       |
|--------|---------------------------|--------------------|
| GET    | `/api/alerts`             | List all alerts    |
| GET    | `/api/alerts/{alert_id}`  | Get single alert   |

### System
| Method | Endpoint       | Description                |
|--------|----------------|----------------------------|
| GET    | `/api/health`  | Health check (DB/Redis/AI) |
| WS     | `/ws/alerts`   | Real-time alert stream     |

## Rule Configuration Examples

### Intrusion Detection
```json
{
  "zone": [[100,120],[400,120],[400,450],[100,450]],
  "target_class": "person",
  "cooldown_seconds": 10
}
```

### Line Crossing
```json
{
  "line": [[200,300],[600,300]],
  "target_class": "person",
  "direction": "both",
  "cooldown_seconds": 5
}
```

### Crowd Threshold
```json
{
  "target_class": "person",
  "threshold": 10,
  "cooldown_seconds": 15
}
```

### 🔥 Fire/Smoke Emergencies
Fire and Smoke emergencies do **not** require localized JSON rules configured per-camera. The system inherently traps "fire" and "smoke" classes across *all* active streams using the weights defined in `YOLO_MODEL_PATH`, checks them against `FIRE_CONFIDENCE_THRESHOLD`, and dispatches critical templates to your WhatsApp recipients automatically!

## Project Structure

```
backend/
├── app/
│   ├── main.py                      # FastAPI entry point
│   ├── core/
│   │   ├── config.py                # Pydantic settings
│   │   ├── database.py              # Async SQLAlchemy
│   │   ├── security.py              # JWT + bcrypt
│   │   ├── dependencies.py          # FastAPI DI
│   │   └── logging.py               # Logging config
│   ├── models/                      # SQLAlchemy models
│   ├── schemas/                     # Pydantic schemas
│   ├── api/routes/                  # Thin API controllers
│   ├── services/
│   │   ├── detection_service.py     # YOLOv8 inference
│   │   ├── tracking_service.py      # ByteTrack tracking
│   │   ├── rule_engine.py           # Security rule logic
│   │   ├── alert_service.py         # Alert + cooldown
│   │   ├── snapshot_service.py      # Evidence images
│   │   ├── stream_service.py        # RTSP/webcam reader
│   │   ├── websocket_manager.py     # WS broadcast
│   │   └── camera_runtime_manager.py
│   ├── workers/
│   │   ├── frame_worker.py          # Per-camera loop
│   │   └── event_worker.py          # Background tasks
│   ├── utils/                       # Image, geometry, time
│   └── static/snapshots/            # Alert evidence
├── tests/
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Future Extensions

This architecture is designed to easily support deeper vertical integration:
- 🪖 PPE/Helmet enforcement
- 👤 Face recognition
- 📝 OCR / license plate reading
- 🧍 Fall detection
- 📊 Anomaly detection
