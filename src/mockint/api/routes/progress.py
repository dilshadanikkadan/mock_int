from __future__ import annotations

from fastapi import APIRouter

from mockint.api.deps import get_interview_loops, get_store
from mockint.api.schemas.progress import ProgressEntryOut
from mockint.ports.store import SessionStatus
from mockint.services.interview_loop import InterviewLoop

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("", response_model=list[ProgressEntryOut])
async def progress_history() -> list[ProgressEntryOut]:
    """Average score per completed session."""
    loops = get_interview_loops()
    completed = await get_store().list(SessionStatus.COMPLETED)
    entries: list[ProgressEntryOut] = []
    for record in completed:
        loop = loops.get(record.id) or InterviewLoop(session=record)
        entries.append(
            ProgressEntryOut(
                sessionId=record.id,
                role=record.role,
                completedAt=record.created_at.isoformat(),
                averageScore=loop.build_report().average_score(),
            )
        )
    return entries
