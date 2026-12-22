from __future__ import annotations

from fastapi import APIRouter

from mockint.adapters.chunked_whisper import get_whisper_engine
from mockint.api.deps import get_llm
from mockint.api.schemas.models import ModelStatusOut
from mockint.config import settings

router = APIRouter(prefix="/models", tags=["models"])


@router.get("", response_model=list[ModelStatusOut])
async def list_models() -> list[ModelStatusOut]:
    """Report which local AI engines are available."""
    is_ollama_ready = await get_llm().health()
    engine = get_whisper_engine()
    await engine.warmup()
    return [
        ModelStatusOut(id="ollama", name="Ollama chat model", installed=is_ollama_ready),
        ModelStatusOut(
            id="whisper",
            name=f"Faster Whisper ({settings.stt_model})",
            installed=engine.ready,
        ),
        ModelStatusOut(id="piper", name="Piper TTS", installed=False),
    ]
