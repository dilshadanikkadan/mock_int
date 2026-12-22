from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum

from mockint.domain.report import InterviewReport, ScoreEntry
from mockint.domain.topic_tree import TopicTree
from mockint.ports.store import SessionRecord


class InterviewPhase(str, Enum):
    IDLE = "idle"
    LISTENING = "listening"
    THINKING = "thinking"
    SPEAKING = "speaking"
    WRAP_UP = "wrap_up"


@dataclass
class InterviewLoop:
    """Interview state machine — orchestrates turns (skeleton)."""

    session: SessionRecord
    phase: InterviewPhase = InterviewPhase.IDLE
    topic_tree: TopicTree = field(default_factory=TopicTree)
    transcript: list[tuple[str, str]] = field(default_factory=list)

    def on_user_text(self, text: str) -> None:
        self.transcript.append(("user", text))
        self.phase = InterviewPhase.THINKING

    def on_ai_text(self, text: str) -> None:
        self.transcript.append(("ai", text))
        self.phase = InterviewPhase.SPEAKING

    def build_report(self) -> InterviewReport:
        scores = [
            ScoreEntry(skill=node.label, score=node.coverage * 10, evidence=node.evidence[:3])
            for node in self.topic_tree.nodes.values()
        ]
        summary = f"Interview for {self.session.role} — {len(self.transcript)} turns."
        return InterviewReport(session_id=self.session.id, summary=summary, scores=scores)