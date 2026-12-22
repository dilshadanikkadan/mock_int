from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class ScoreEntry:
    skill: str
    score: float
    evidence: list[str] = field(default_factory=list)


@dataclass
class InterviewReport:
    session_id: str
    summary: str = ""
    scores: list[ScoreEntry] = field(default_factory=list)

    def average_score(self) -> float:
        if not self.scores:
            return 0.0
        return sum(s.score for s in self.scores) / len(self.scores)