from __future__ import annotations

from enum import StrEnum


class Persona(StrEnum):
    TECH_LEAD = "tech_lead"
    MANAGER = "manager"


class InterviewType(StrEnum):
    SKILL = "skill"
    JOB = "job"