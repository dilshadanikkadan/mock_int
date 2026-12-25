from functools import lru_cache

from mockint.adapters.ollama_llm import OllamaLLM
from mockint.adapters.sqlite_store import SQLiteSessionStore
from mockint.config import settings
from mockint.services.interview_loop import InterviewLoop
from mockint.services.session_service import SessionService


@lru_cache
def get_store() -> SQLiteSessionStore:
    db_path = settings.database_url.removeprefix("sqlite:///")
    return SQLiteSessionStore(db_path)


@lru_cache
def get_llm() -> OllamaLLM:
    return OllamaLLM()


@lru_cache
def get_interview_loops() -> dict[str, InterviewLoop]:
    return {}


@lru_cache
def get_session_service() -> SessionService:
    return SessionService(get_store(), get_interview_loops())