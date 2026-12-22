from __future__ import annotations

import sqlite3
import uuid
from datetime import datetime
from pathlib import Path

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
                    job_description TEXT NOT NULL,
                    status TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )

    async def create(self, role: str, job_description: str) -> SessionRecord:
        record = SessionRecord(
            id=str(uuid.uuid4()),
            role=role,
            job_description=job_description,
            status=SessionStatus.SETUP,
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
                INSERT INTO sessions (id, role, job_description, status, created_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    role=excluded.role,
                    job_description=excluded.job_description,
                    status=excluded.status
                """,
                (
                    session.id,
                    session.role,
                    session.job_description,
                    session.status.value,
                    session.created_at.isoformat(),
                ),
            )


def _row_to_record(row: sqlite3.Row) -> SessionRecord:
    return SessionRecord(
        id=str(row["id"]),
        role=str(row["role"]),
        job_description=str(row["job_description"]),
        status=SessionStatus(str(row["status"])),
        created_at=datetime.fromisoformat(str(row["created_at"])),
    )