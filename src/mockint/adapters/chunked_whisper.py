from __future__ import annotations

import asyncio
from functools import lru_cache
from typing import Any

import numpy as np

from mockint.config import settings
from mockint.services.stt_chunked import ChunkedSttSession, DEFAULT_PROMPT


class ChunkedWhisperEngine:
    def __init__(self) -> None:
        self._model: Any = None
        self._load_error: str | None = None

    def _ensure_model(self) -> None:
        if self._model is not None or self._load_error is not None:
            return
        try:
            from faster_whisper import WhisperModel

            self._model = WhisperModel(
                settings.stt_model,
                device="cpu",
                compute_type="int8",
                cpu_threads=settings.stt_cpu_threads,
            )
            self._model.transcribe(
                np.zeros(16_000, dtype=np.float32),
                language="en",
            )
        except Exception as exc:  # noqa: BLE001 — surface to client
            self._load_error = str(exc)

    @property
    def ready(self) -> bool:
        self._ensure_model()
        return self._model is not None

    @property
    def error(self) -> str | None:
        self._ensure_model()
        return self._load_error

    def transcribe_sync(self, audio: np.ndarray, prompt: str) -> str:
        self._ensure_model()
        if self._model is None:
            raise RuntimeError(self._load_error or "STT model not loaded")

        segments, _ = self._model.transcribe(
            audio,
            language="en",
            beam_size=5,
            vad_filter=True,
            condition_on_previous_text=False,
            initial_prompt=prompt,
        )
        return " ".join(s.text.strip() for s in segments).strip()

    def new_session(self, prompt: str = DEFAULT_PROMPT) -> ChunkedSttSession:
        return ChunkedSttSession(
            transcribe_fn=self.transcribe_sync,
            prompt=prompt,
        )

    async def warmup(self) -> None:
        await asyncio.to_thread(self._ensure_model)


@lru_cache
def get_whisper_engine() -> ChunkedWhisperEngine:
    return ChunkedWhisperEngine()