from mockint.ports.llm import LLMPort


class FakeLLM:
    def __init__(self, responses: list[str] | None = None) -> None:
        self._responses = list(responses or ["on_topic"])
        self.calls: list[tuple[str, str]] = []

    async def complete(self, system: str, user: str) -> str:
        self.calls.append((system, user))
        if self._responses:
            return self._responses.pop(0)
        return "partial"

    async def health(self) -> bool:
        return True


def assert_implements_llm_port(fake: FakeLLM) -> LLMPort:
    return fake