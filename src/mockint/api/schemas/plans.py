from datetime import datetime

from pydantic import BaseModel, Field


class PlanCreateIn(BaseModel):
    role: str = Field(min_length=1)
    jd_text: str = Field(min_length=1)


class PlanOut(BaseModel):
    id: str
    role: str
    jd_text: str
    created_at: datetime
