"""WebSocket routers."""

from fastapi import APIRouter

from mockint.api.ws import interview, stt

ws_router = APIRouter()
ws_router.include_router(interview.router)
ws_router.include_router(stt.router)
