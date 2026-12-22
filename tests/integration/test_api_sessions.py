import pytest
from httpx import ASGITransport, AsyncClient

from mockint.main import app


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


@pytest.mark.asyncio
async def test_create_and_fetch_session(tmp_path, monkeypatch) -> None:
    db = tmp_path / "test.db"
    from mockint.api import deps
    from mockint.config import settings

    monkeypatch.setattr(settings, "database_url", f"sqlite:///{db}")
    deps.get_store.cache_clear()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        created = await client.post(
            "/api/sessions",
            json={"role": "Backend", "jobDescription": "Python\nSQL"},
        )
        assert created.status_code == 200
        session_id = created.json()["id"]
        fetched = await client.get(f"/api/sessions/{session_id}")
        assert fetched.status_code == 200
        assert fetched.json()["role"] == "Backend"