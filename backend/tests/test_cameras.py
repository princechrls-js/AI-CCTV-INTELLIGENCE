import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_camera(client: AsyncClient, token: str):
    pass

@pytest.mark.asyncio
async def test_get_cameras(client: AsyncClient, token: str):
    pass
