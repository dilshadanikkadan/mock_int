from __future__ import annotations

import uuid

from mockint.domain.plan import Plan


class PlannerService:
    """Builds interview plans from a role and job description."""

    async def create_plan(self, role: str, jd_text: str) -> Plan:
        # Planning logic is not designed yet; this only echoes the input back.
        return Plan(id=str(uuid.uuid4()), role=role, jd_text=jd_text)
    