from __future__ import annotations

from typing import Any, Protocol


class LLMPort(Protocol):
    """Port for chat-completion LLM backends."""

    async def complete(
        self,
        system: str,
        user: str,
        *,
        format_schema: dict[str, Any] | None = None,
        temperature: float | None = None,
        num_predict: int | None = None,
    ) -> str: ...

    async def health(self) -> bool: ...
