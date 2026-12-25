import pytest
from httpx import ASGITransport, AsyncClient

from mockint.api import deps
from mockint.config import settings
from mockint.main import app


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


@pytest.mark.asyncio
async def test_create_and_fetch_session(tmp_path, monkeypatch) -> None:
    db = tmp_path / "test.db"
    monkeypatch.setattr(settings, "database_url", f"sqlite:///{db}")
    deps.get_store.cache_clear()
    deps.get_interview_loops.cache_clear()
    deps.get_session_service.cache_clear()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        created = await client.post(
            "/api/sessions",
            json={
                "interviewType": "skill",
                "skillId": "python",
                "level": "beginner",
                "durationMinutes": 30,
            },
        )
        assert created.status_code == 201
        session_id = created.json()["id"]
        fetched = await client.get(f"/api/sessions/{session_id}")
        assert fetched.status_code == 200
        assert fetched.json()["role"] == "Python"