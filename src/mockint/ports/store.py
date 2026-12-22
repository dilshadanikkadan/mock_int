from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Protocol


class SessionStatus(str, Enum):
    SETUP = "setup"
    ACTIVE = "active"
    COMPLETED = "completed"


@dataclass
class SessionRecord:
    id: str
    role: str
    job_description: str
    status: SessionStatus = SessionStatus.SETUP
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


class SessionStorePort(Protocol):
    async def create(self, role: str, job_description: str) -> SessionRecord: ...

    async def get(self, session_id: str) -> SessionRecord | None: ...

    async def list(self, status: SessionStatus | None = None) -> list[SessionRecord]: ...

    async def save(self, session: SessionRecord) -> None: ...