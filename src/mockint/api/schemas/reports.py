from pydantic import BaseModel


class ReportScoreOut(BaseModel):
    skill: str
    score: float
    evidence: list[str]


class InterviewReportOut(BaseModel):
    sessionId: str
    scores: list[ReportScoreOut]
    summary: str
