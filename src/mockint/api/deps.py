from functools import lru_cache

from mockint.adapters.ollama_llm import OllamaLLM
from mockint.adapters.sqlite_store import SQLiteSessionStore
from mockint.config import settings
from mockint.services.interview_loop import InterviewLoop
from mockint.services.planner import PlannerService


@lru_cache
def get_store() -> SQLiteSessionStore:
    db_path = settings.database_url.removeprefix("sqlite:///")
    return SQLiteSessionStore(db_path)


@lru_cache
def get_llm() -> OllamaLLM:
    return OllamaLLM()


@lru_cache
def get_planner() -> PlannerService:
    return PlannerService()


@lru_cache
def get_interview_loops() -> dict[str, InterviewLoop]:
    """In-memory loops keyed by session id; lost on restart until loops are persisted."""
    return {}
