from __future__ import annotations

from fastapi import APIRouter, status

from mockint.api.deps import get_planner
from mockint.api.schemas.plans import PlanCreateIn, PlanOut

router = APIRouter(prefix="/plans", tags=["plans"])


@router.post("", response_model=PlanOut, status_code=status.HTTP_201_CREATED)
async def create_plan(body: PlanCreateIn) -> PlanOut:
    """Create an interview plan from a role and job description."""
    plan = await get_planner().create_plan(body.role, body.jd_text)
    return PlanOut(
        id=plan.id,
        role=plan.role,
        jd_text=plan.jd_text,
        created_at=plan.created_at,
    )
