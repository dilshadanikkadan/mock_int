from pydantic import BaseModel


class ProgressEntryOut(BaseModel):
    sessionId: str
    role: str
    completedAt: str
    averageScore: float
