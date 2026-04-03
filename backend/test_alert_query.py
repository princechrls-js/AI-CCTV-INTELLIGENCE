import asyncio
from sqlalchemy import select
from app.core.database import engine, AsyncSession
from app.models.alert import Alert

async def test_query():
    async with AsyncSession(engine) as session:
        try:
            query = select(Alert)
            result = await session.execute(query)
            alerts = result.scalars().all()
            print(f"Alerts: {alerts}")
        except Exception as e:
            print(f"Query Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_query())
