from __future__ import annotations

from fastapi import APIRouter, HTTPException, Response, status

from mockint.api.deps import get_session_service
from mockint.api.mappers.session_mapper import to_session_out
from mockint.api.mappers.setup_mapper import to_session_setup
from mockint.api.schemas.sessions import SessionOut, SetupIn
from mockint.services.plan_content import LevelNotFoundError, SkillNotFoundError
from mockint.services.session_service import (
    InvalidSessionSetupError,
    JobInterviewNotSupportedError,
    SessionNotFoundError,
)

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("", response_model=SessionOut)
async def create_session(body: SetupIn, response: Response) -> SessionOut:
    service = get_session_service()
    try:
        result = await service.create(to_session_setup(body))
    except JobInterviewNotSupportedError as exc:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="job interviews are not implemented yet",
        ) from exc
    except InvalidSessionSetupError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except (SkillNotFoundError, LevelNotFoundError) as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    response.status_code = (
        status.HTTP_200_OK if result.reused_existing else status.HTTP_201_CREATED
    )
    return to_session_out(result.record, reused_existing=result.reused_existing)


@router.get("/{session_id}", response_model=SessionOut)
async def get_session(session_id: str) -> SessionOut:
    service = get_session_service()
    try:
        record = await service.get(session_id)
    except SessionNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="session not found",
        )
    return to_session_out(record)