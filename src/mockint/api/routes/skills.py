from __future__ import annotations

from fastapi import APIRouter

from mockint.api.schemas.skills import SkillOut
from mockint.services import plan_content

router = APIRouter(prefix="/skills", tags=["skills"])


@router.get("", response_model=list[SkillOut])
async def list_skills() -> list[SkillOut]:
    """List skills and levels available from static curriculum files."""
    return [
        SkillOut(id=item.skill_id, name=item.name, levels=list(item.levels))
        for item in plan_content.list_skills()
    ]