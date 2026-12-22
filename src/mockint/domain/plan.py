from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass
class Plan:
    """Interview plan derived from a role and job description."""

    id: str
    role: str
    jd_text: str
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
