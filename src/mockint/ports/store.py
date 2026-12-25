from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum
from typing import Protocol

from mockint.domain.enums import InterviewType


class SessionStatus(StrEnum):
    SETUP = "setup"
    ACTIVE = "active"
    COMPLETED = "completed"


@dataclass
class SessionRecord:
    id: str
    role: str
    interview_type: InterviewType
    status: SessionStatus = SessionStatus.SETUP
    skill_id: str | None = None
    level: str | None = None
    duration_minutes: int | None = None
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))


class SessionStorePort(Protocol):
    async def create(self, record: SessionRecord) -> SessionRecord: ...

    async def get(self, session_id: str) -> SessionRecord | None: ...

    async def find_matching_setup_session(
        self,
        *,
        interview_type: InterviewType,
        skill_id: str | None = None,
        level: str | None = None,
    ) -> SessionRecord | None: ...

    async def create_setup_skill_session(
        self, record: SessionRecord
    ) -> tuple[SessionRecord, bool]: ...

    async def list(self, status: SessionStatus | None = None) -> list[SessionRecord]: ...

    async def save(self, session: SessionRecord) -> None: ...