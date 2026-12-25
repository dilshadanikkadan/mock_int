from __future__ import annotations

from mockint.api.schemas.sessions import SessionOut
from mockint.ports.store import SessionRecord


def to_session_out(record: SessionRecord, *, reused_existing: bool = False) -> SessionOut:
    return SessionOut(
        id=record.id,
        role=record.role,
        interview_type=record.interview_type,
        created_at=record.created_at,
        status=record.status.value,  # type: ignore[arg-type]
        skill_id=record.skill_id,
        level=record.level,
        duration_minutes=record.duration_minutes,
        reused_existing=reused_existing,
    )