from mockint.ports.stt import STTPort


class FakeSTT:
    def __init__(self, text: str = "sample answer") -> None:
        self._text = text
        self.chunks: list[bytes] = []

    async def transcribe(self, audio: bytes, mime: str = "audio/webm") -> str:
        _ = mime
        self.chunks.append(audio)
        return self._text


def assert_implements_stt_port(fake: FakeSTT) -> STTPort:
    return fake