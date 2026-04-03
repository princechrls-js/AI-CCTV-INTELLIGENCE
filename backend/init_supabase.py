import asyncio
from app.core.config import settings
from app.core.database import engine, Base
from app.models.user import User
from app.models.camera import Camera
from app.models.rule import Rule
from app.models.alert import Alert
from app.models.event_log import EventLog

async def init_db():
    print(f"Connecting to {settings.DATABASE_URL.split('@')[-1]} ...")
    async with engine.begin() as conn:
        print("Running Base.metadata.create_all...")
        await conn.run_sync(Base.metadata.create_all)
    print("Tables synchronized across remote Supabase instance successfully!")
    
    # Let's count the tables to ensure they're there
    from sqlalchemy import text
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT tablename FROM pg_tables WHERE schemaname='public'"))
        tables = [r[0] for r in res.fetchall()]
        print(f"Public Schema Tables: {tables}")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(init_db())
