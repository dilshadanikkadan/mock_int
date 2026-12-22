from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException

from mockint.api.deps import get_interview_loops, get_store
from mockint.api.schemas.reports import InterviewReportOut, ReportScoreOut
from mockint.api.schemas.sessions import SessionOut, SessionSummaryOut, SetupIn
from mockint.ports.store import SessionRecord, SessionStatus
from mockint.services.interview_loop import InterviewLoop

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.get("", response_model=list[SessionSummaryOut])
async def list_sessions(status: Optional[str] = None) -> list[SessionSummaryOut]:
    """List sessions, optionally filtered by status."""
    parsed = SessionStatus(status) if status else None
    records = await get_store().list(parsed)
    return [_to_session_summary(record) for record in records]


@router.post("", response_model=SessionOut)
async def create_session(body: SetupIn) -> SessionOut:
    """Create a session in the setup state."""
    record = await get_store().create(body.role, body.job_description)
    get_interview_loops()[record.id] = InterviewLoop(session=record)
    return _to_session_out(record)


@router.get("/{session_id}", response_model=SessionOut)
async def get_session(session_id: str) -> SessionOut:
    """Fetch one session by id."""
    return _to_session_out(await _get_record_or_404(session_id))


@router.post("/{session_id}/start", response_model=SessionOut)
async def start_session(session_id: str) -> SessionOut:
    """Mark a session as active."""
    return _to_session_out(await _set_status(session_id, SessionStatus.ACTIVE))


@router.post("/{session_id}/end", response_model=SessionOut)
async def end_session(session_id: str) -> SessionOut:
    """Mark a session as completed."""
    return _to_session_out(await _set_status(session_id, SessionStatus.COMPLETED))


@router.get("/{session_id}/report", response_model=InterviewReportOut)
async def get_report(session_id: str) -> InterviewReportOut:
    """Build the interview report for a session."""
    record = await _get_record_or_404(session_id)
    loop = get_interview_loops().get(session_id) or InterviewLoop(session=record)
    report = loop.build_report()
    return InterviewReportOut(
        sessionId=report.session_id,
        summary=report.summary,
        scores=[
            ReportScoreOut(skill=score.skill, score=score.score, evidence=score.evidence)
            for score in report.scores
        ],
    )


async def _get_record_or_404(session_id: str) -> SessionRecord:
    record = await get_store().get(session_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return record


async def _set_status(session_id: str, status: SessionStatus) -> SessionRecord:
    record = await _get_record_or_404(session_id)
    record.status = status
    await get_store().save(record)
    return record


def _to_session_summary(record: SessionRecord) -> SessionSummaryOut:
    return SessionSummaryOut(
        id=record.id,
        role=record.role,
        created_at=record.created_at,
        status=record.status.value,  # type: ignore[arg-type]
    )


def _to_session_out(record: SessionRecord) -> SessionOut:
    return SessionOut(
        id=record.id,
        role=record.role,
        created_at=record.created_at,
        status=record.status.value,  # type: ignore[arg-type]
        job_description=record.job_description,
    )
