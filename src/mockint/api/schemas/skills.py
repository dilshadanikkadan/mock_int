from __future__ import annotations

from pydantic import BaseModel, Field


class SkillOut(BaseModel):
    id: str
    name: str
    levels: list[str] = Field(default_factory=list)