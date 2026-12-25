from __future__ import annotations

from dataclasses import dataclass

from mockint.domain.plan_tree import TopicNode
from mockint.domain.report import InterviewReport
from mockint.ports.store import SessionRecord


@dataclass
class InterviewLoop:
    """In-memory session: metadata plus curriculum tree loaded from content files."""

    session: SessionRecord
    plan_tree: TopicNode | None = None

    def has_curriculum(self) -> bool:
        return self.plan_tree is not None

    def build_report(self) -> InterviewReport:
        """Placeholder until reporting is implemented."""
        return InterviewReport(
            session_id=self.session.id,
            summary=f"Interview for {self.session.role}",
            scores=[],
        )