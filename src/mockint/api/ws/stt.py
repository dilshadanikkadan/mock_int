from __future__ import annotations

import asyncio
import json
import struct

import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from mockint.adapters.chunked_whisper import get_whisper_engine
from mockint.services.stt_chunked import ChunkedSttSession

router = APIRouter()

# Binary frame: 'f32' magic + int32 sample_rate + float32 PCM mono
_MAGIC = b"f32\x00"


def _decode_audio(payload: bytes) -> tuple[np.ndarray, int]:
    if payload.startswith(_MAGIC) and len(payload) >= 12:
        (sr,) = struct.unpack_from("<i", payload, 4)
        samples = np.frombuffer(payload[8:], dtype=np.float32)
        return samples, sr
    # legacy: raw float32 @ 16kHz
    return np.frombuffer(payload, dtype=np.float32), 16_000


@router.websocket("/ws/stt")
async def stt_stream_ws(websocket: WebSocket) -> None:
    await websocket.accept()
    engine = get_whisper_engine()
    session: ChunkedSttSession | None = None

    try:
        await engine.warmup()
        if not engine.ready:
            await websocket.send_json(
                {
                    "type": "stt:error",
                    "payload": {
                        "message": engine.error or "Failed to load faster-whisper",
                    },
                }
            )

        while True:
            message = await websocket.receive()
            if message.get("type") == "websocket.disconnect":
                break

            if "bytes" in message and message["bytes"] is not None:
                if session is None:
                    continue
                audio, sr = _decode_audio(message["bytes"])
                updates = await asyncio.to_thread(session.ingest_pcm, audio, sr)
                for update in updates:
                    await websocket.send_json(
                        {"type": "stt:update", "payload": update}
                    )
                continue

            raw = message.get("text")
            if not raw:
                continue

            data = json.loads(raw)
            msg_type = data.get("type")
            payload = data.get("payload") or {}

            if msg_type == "stt:start":
                session = engine.new_session(prompt=str(payload.get("prompt", "")))
                await websocket.send_json({"type": "stt:ready", "payload": {}})
                await websocket.send_json(
                    {
                        "type": "stt:update",
                        "payload": {"text": "", "metrics": "Listening..."},
                    }
                )
            elif msg_type == "stt:stop":
                if session is not None:
                    final = await asyncio.to_thread(session.finalize)
                    await websocket.send_json(
                        {"type": "stt:final", "payload": final}
                    )
                    session = None
    except WebSocketDisconnect:
        return
