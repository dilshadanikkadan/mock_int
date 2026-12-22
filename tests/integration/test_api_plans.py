import pytest
from httpx import ASGITransport, AsyncClient

from mockint.main import app


@pytest.mark.asyncio
async def test_create_plan_returns_created_plan() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post(
            "/api/plans",
            json={"role": "Backend", "jd_text": "Python\nSQL"},
        )
    assert response.status_code == 201
    body = response.json()
    assert body["role"] == "Backend"
    assert body["jd_text"] == "Python\nSQL"
    assert body["id"]


@pytest.mark.asyncio
async def test_create_plan_rejects_empty_jd_text() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/plans", json={"role": "Backend", "jd_text": ""})
    assert response.status_code == 422
