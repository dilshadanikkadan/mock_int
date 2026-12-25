from __future__ import annotations

import asyncio
import uuid
from dataclasses import dataclass, field

from mockint.domain.enums import InterviewType
from mockint.domain.plan_tree import TopicNode
from mockint.domain.session_setup import SessionSetup
from mockint.ports.store import SessionRecord, SessionStatus, SessionStorePort
from mockint.services.interview_loop import InterviewLoop
from mockint.services.plan_content import load_topic_tree, skill_display_name


class SessionNotFoundError(Exception):
    def __init__(self, session_id: str) -> None:
        super().__init__(f"session not found: {session_id}")
        self.session_id = session_id


class JobInterviewNotSupportedError(Exception):
    def __init__(self) -> None:
        super().__init__("job interviews are not implemented yet")


class InvalidSessionSetupError(Exception):
    def __init__(self, message: str) -> None:
        super().__init__(message)


@dataclass(frozen=True)
class CreateSessionResult:
    record: SessionRecord
    reused_existing: bool


@dataclass
class SessionService:
    
    store: SessionStorePort
    loops: dict[str, InterviewLoop]
    _loop_locks: dict[str, asyncio.Lock] = field(default_factory=dict)

    async def get(self, session_id: str) -> SessionRecord:
        record = await self.store.get(session_id)
        if record is None:
            raise SessionNotFoundError(session_id)
        await self._load_loop(record)
        return record

    async def create(self, setup: SessionSetup) -> CreateSessionResult:
        if setup.interview_type is InterviewType.JOB:
            raise JobInterviewNotSupportedError()

        skill_id, level = _normalized_skill_fields(setup)
        plan_tree = await asyncio.to_thread(load_topic_tree, skill_id, level)

        record = SessionRecord(
            id=str(uuid.uuid4()),
            role=skill_display_name(skill_id),
            interview_type=InterviewType.SKILL,
            status=SessionStatus.SETUP,
            skill_id=skill_id,
            level=level,
            duration_minutes=setup.duration_minutes,
        )
        stored, is_new = await self.store.create_setup_skill_session(record)
        await self._attach_loop(stored, plan_tree if is_new else None)
        return CreateSessionResult(record=stored, reused_existing=not is_new)

    async def _attach_loop(
        self,
        record: SessionRecord,
        plan_tree: TopicNode | None,
    ) -> None:
        if record.id in self.loops:
            return
        if plan_tree is not None:
            self.loops[record.id] = InterviewLoop(session=record, plan_tree=plan_tree)
            return
        await self._load_loop(record)

    async def _load_loop(self, record: SessionRecord) -> None:
        if record.id in self.loops:
            return
        lock = self._loop_locks.setdefault(record.id, asyncio.Lock())
        async with lock:
            if record.id in self.loops:
                return
            if (
                record.interview_type is InterviewType.SKILL
                and record.skill_id
                and record.level
            ):
                tree = await asyncio.to_thread(
                    load_topic_tree,
                    record.skill_id,
                    record.level,
                )
                self.loops[record.id] = InterviewLoop(session=record, plan_tree=tree)
                return
            self.loops[record.id] = InterviewLoop(session=record)


def _normalized_skill_fields(setup: SessionSetup) -> tuple[str, str]:
    if not setup.skill_id or not setup.skill_id.strip():
        raise InvalidSessionSetupError("skillId is required for skill interviews")
    if not setup.level or not setup.level.strip():
        raise InvalidSessionSetupError("level is required for skill interviews")
    return setup.skill_id.strip().lower(), setup.level.strip().lower()