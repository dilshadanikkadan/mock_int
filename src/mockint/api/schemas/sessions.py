from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SessionSummaryOut(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    role: str
    created_at: datetime = Field(serialization_alias="createdAt")
    status: Literal["setup", "active", "completed"]


class SetupIn(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    role: str
    job_description: str = Field(alias="jobDescription")


class SessionOut(SessionSummaryOut):
    job_description: str = Field(serialization_alias="jobDescription")
