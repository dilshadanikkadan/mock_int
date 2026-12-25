from datetime import datetime
from typing import Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator

from mockint.domain.enums import InterviewType


class SessionOut(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    role: str
    interview_type: InterviewType = Field(serialization_alias="interviewType")
    created_at: datetime = Field(serialization_alias="createdAt")
    status: Literal["setup", "active", "completed"]
    skill_id: str | None = Field(default=None, serialization_alias="skillId")
    level: str | None = None
    duration_minutes: int | None = Field(default=None, serialization_alias="durationMinutes")
    reused_existing: bool = Field(default=False, serialization_alias="reusedExisting")


class SetupIn(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    interview_type: InterviewType = Field(alias="interviewType")
    skill_id: str | None = Field(default=None, alias="skillId")
    level: str | None = None
    duration_minutes: int = Field(default=30, alias="durationMinutes", ge=5, le=180)

    @model_validator(mode="after")
    def validate_skill_fields(self) -> Self:
        if self.interview_type is not InterviewType.SKILL:
            return self
        if self.skill_id and self.skill_id.strip() and self.level and self.level.strip():
            return self
        raise ValueError("skillId and level are required for skill interviews")