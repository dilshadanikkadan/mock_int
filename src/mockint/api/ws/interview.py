import json
from typing import Any

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()


@router.websocket("/ws")
async def interview_ws(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            raw = await websocket.receive_text()
            message = json.loads(raw)
            msg_type = message.get("type")
            payload: dict[str, Any] = message.get("payload") or {}

            if msg_type == "interview:join":
                await websocket.send_json(
                    {
                        "type": "persona:switch",
                        "payload": {
                            "sessionId": payload.get("sessionId"),
                            "personaId": "eng",
                            "label": "Engineering lead",
                        },
                    }
                )
            elif msg_type == "voice:chunk":
                # STT + loop will plug in here
                pass
    except WebSocketDisconnect:
        return
