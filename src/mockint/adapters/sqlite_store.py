from __future__ import annotations

import sqlite3
import uuid
from datetime import datetime
from pathlib import Path

from mockint.domain.enums import InterviewType
from mockint.ports.store import SessionRecord, SessionStatus, SessionStorePort


class SQLiteSessionStore(SessionStorePort):
    def __init__(self, path: str | Path = "mockint.db") -> None:
        self._path = Path(path)
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self._path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_schema(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS sessions (
                    id TEXT PRIMARY KEY,
                    role TEXT NOT NULL,
                    interview_type TEXT NOT NULL DEFAULT 'skill',
                    status TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    skill_id TEXT,
                    level TEXT,
                    duration_minutes INTEGER
                )
                """
            )
            existing = {row[1] for row in conn.execute("PRAGMA table_info(sessions)")}
            if "interview_type" not in existing:
                conn.execute(
                    "ALTER TABLE sessions ADD COLUMN interview_type TEXT NOT NULL DEFAULT 'skill'"
                )
            if "skill_id" not in existing:
                conn.execute("ALTER TABLE sessions ADD COLUMN skill_id TEXT")
            if "level" not in existing:
                conn.execute("ALTER TABLE sessions ADD COLUMN level TEXT")
            if "duration_minutes" not in existing:
                conn.execute("ALTER TABLE sessions ADD COLUMN duration_minutes INTEGER")
            conn.execute(
                """
                CREATE UNIQUE INDEX IF NOT EXISTS uq_sessions_skill_setup
                ON sessions (interview_type, skill_id, level)
                WHERE status = 'setup' AND interview_type = 'skill'
                """
            )

    async def create(self, record: SessionRecord) -> SessionRecord:
        if not record.id:
            record = SessionRecord(
                id=str(uuid.uuid4()),
                role=record.role,
                interview_type=record.interview_type,
                status=record.status,
                skill_id=record.skill_id,
                level=record.level,
                duration_minutes=record.duration_minutes,
                created_at=record.created_at,
            )
        await self.save(record)
        return record

    async def get(self, session_id: str) -> SessionRecord | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM sessions WHERE id = ?", (session_id,)
            ).fetchone()
        if row is None:
            return None
        return _row_to_record(row)

    async def find_matching_setup_session(
        self,
        *,
        interview_type: InterviewType,
        skill_id: str | None = None,
        level: str | None = None,
    ) -> SessionRecord | None:
        with self._connect() as conn:
            row = conn.execute(
                """
                SELECT * FROM sessions
                WHERE status = ?
                  AND interview_type = ?
                  AND skill_id IS ?
                  AND level IS ?
                ORDER BY created_at DESC
                LIMIT 1
                """,
                (
                    SessionStatus.SETUP.value,
                    interview_type.value,
                    skill_id,
                    level,
                ),
            ).fetchone()
        if row is None:
            return None
        return _row_to_record(row)

    async def create_setup_skill_session(
        self, record: SessionRecord
    ) -> tuple[SessionRecord, bool]:
        if record.interview_type is not InterviewType.SKILL:
            raise ValueError("create_setup_skill_session requires a skill interview")
        if not record.skill_id or not record.level:
            raise ValueError("skill_id and level are required")
        if record.status is not SessionStatus.SETUP:
            raise ValueError("create_setup_skill_session requires setup status")

        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            try:
                existing = conn.execute(
                    """
                    SELECT * FROM sessions
                    WHERE status = ?
                      AND interview_type = ?
                      AND skill_id = ?
                      AND level = ?
                    LIMIT 1
                    """,
                    (
                        SessionStatus.SETUP.value,
                        InterviewType.SKILL.value,
                        record.skill_id,
                        record.level,
                    ),
                ).fetchone()
                if existing is not None:
                    conn.execute("COMMIT")
                    return _row_to_record(existing), False

                conn.execute(
                    """
                    INSERT INTO sessions (
                        id, role, interview_type, status, created_at,
                        skill_id, level, duration_minutes
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        record.id,
                        record.role,
                        record.interview_type.value,
                        record.status.value,
                        record.created_at.isoformat(),
                        record.skill_id,
                        record.level,
                        record.duration_minutes,
                    ),
                )
                conn.commit()
                return record, True
            except sqlite3.IntegrityError:
                conn.rollback()
                row = conn.execute(
                    """
                    SELECT * FROM sessions
                    WHERE status = ?
                      AND interview_type = ?
                      AND skill_id = ?
                      AND level = ?
                    LIMIT 1
                    """,
                    (
                        SessionStatus.SETUP.value,
                        InterviewType.SKILL.value,
                        record.skill_id,
                        record.level,
                    ),
                ).fetchone()
                if row is None:
                    raise
                return _row_to_record(row), False

    async def list(self, status: SessionStatus | None = None) -> list[SessionRecord]:
        with self._connect() as conn:
            if status is None:
                rows = conn.execute(
                    "SELECT * FROM sessions ORDER BY created_at DESC"
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM sessions WHERE status = ? ORDER BY created_at DESC",
                    (status.value,),
                ).fetchall()
        return [_row_to_record(r) for r in rows]

    async def save(self, session: SessionRecord) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO sessions (
                    id, role, interview_type, status, created_at,
                    skill_id, level, duration_minutes
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    role=excluded.role,
                    interview_type=excluded.interview_type,
                    status=excluded.status,
                    skill_id=excluded.skill_id,
                    level=excluded.level,
                    duration_minutes=excluded.duration_minutes
                """,
                (
                    session.id,
                    session.role,
                    session.interview_type.value,
                    session.status.value,
                    session.created_at.isoformat(),
                    session.skill_id,
                    session.level,
                    session.duration_minutes,
                ),
            )


def _row_to_record(row: sqlite3.Row) -> SessionRecord:
    keys = row.keys()
    raw_type = row["interview_type"] if "interview_type" in keys else InterviewType.SKILL.value
    duration = row["duration_minutes"] if "duration_minutes" in keys else None
    return SessionRecord(
        id=str(row["id"]),
        role=str(row["role"]),
        interview_type=InterviewType(str(raw_type)),
        status=SessionStatus(str(row["status"])),
        skill_id=str(row["skill_id"]) if "skill_id" in keys and row["skill_id"] else None,
        level=str(row["level"]) if "level" in keys and row["level"] else None,
        duration_minutes=int(duration) if duration is not None else None,
        created_at=datetime.fromisoformat(str(row["created_at"])),
    )