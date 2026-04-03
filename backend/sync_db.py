import asyncio
from app.core.database import engine, Base
from app.models import camera, rule, alert, event_log # ensure models are imported

async def sync():
    print("Dropping all tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        print("Recreating all tables with updated schema...")
        await conn.run_sync(Base.metadata.create_all)
    print("Database sync complete.")

if __name__ == "__main__":
    asyncio.run(sync())
