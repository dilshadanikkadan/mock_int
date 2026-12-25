from __future__ import annotations

from typing import Any

from mockint.ports.llm import LLMPort


class FakeLLM:
    def __init__(self, responses: list[str] | None = None) -> None:
        self._responses = list(responses or ["on_topic"])
        self.calls: list[tuple[str, str]] = []
        self.temperatures: list[float | None] = []

    async def complete(
        self,
        system: str,
        user: str,
        *,
        format_schema: dict[str, Any] | None = None,
        temperature: float | None = None,
        num_predict: int | None = None,
    ) -> str:
        self.calls.append((system, user))
        self.temperatures.append(temperature)
        if self._responses:
            return self._responses.pop(0)
        return "partial"

    async def health(self) -> bool:
        return True


def assert_implements_llm_port(fake: FakeLLM) -> LLMPort:
    return fake
