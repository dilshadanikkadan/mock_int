from __future__ import annotations

from dataclasses import dataclass

from mockint.domain.enums import InterviewType


@dataclass(frozen=True)
class SessionSetup:
    interview_type: InterviewType
    skill_id: str | None = None
    level: str | None = None
    duration_minutes: int = 30