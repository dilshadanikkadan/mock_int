from __future__ import annotations

from mockint.api.schemas.sessions import SetupIn
from mockint.domain.session_setup import SessionSetup


def to_session_setup(body: SetupIn) -> SessionSetup:
    return SessionSetup(
        interview_type=body.interview_type,
        skill_id=body.skill_id,
        level=body.level,
        duration_minutes=body.duration_minutes,
    )