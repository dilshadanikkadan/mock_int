from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="MOCKINT_", env_file=".env")

    database_url: str = "sqlite:///./mockint.db"
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen2.5-coder:0.5b"
    whisper_model: str = "base"
    stt_model: str = "small.en"
    stt_cpu_threads: int = 4
    piper_voice: str = "en_US-lessac-medium"

    prompts_dir: Path = Path(__file__).resolve().parent / "prompts"

    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]


settings = Settings()