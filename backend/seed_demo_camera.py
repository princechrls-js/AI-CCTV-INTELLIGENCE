import asyncio
from sqlalchemy import text
from app.core.database import engine

async def seed():
    async with engine.connect() as conn:
        # Check if cameras table exists and has data
        res = await conn.execute(text("SELECT COUNT(*) FROM cameras"))
        count = res.scalar()
        
        if count == 0:
            print("Seeding demo camera...")
            await conn.execute(
                text("INSERT INTO cameras (name, location, rtsp_url, status, is_active) VALUES (:name, :location, :rtsp_url, :status, :is_active)"),
                {
                    "name": "Front Entrance",
                    "location": "Main Lobby",
                    "rtsp_url": "rtsp://localhost:8554/front-entrance",
                    "status": "online",
                    "is_active": True
                }
            )
            await conn.commit()
            print("Demo camera 'Front Entrance' seeded successfully!")
        else:
            print(f"System already has {count} cameras. Skipping seed.")

if __name__ == "__main__":
    asyncio.run(seed())
