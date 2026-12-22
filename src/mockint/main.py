"""Composition root: builds the FastAPI app and mounts every router."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from mockint.adapters.chunked_whisper import get_whisper_engine
from mockint.api.routes import api_router
from mockint.api.ws import ws_router
from mockint.config import settings


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    # Load Whisper in the background so the first transcription isn't slow.
    warmup_task = asyncio.create_task(get_whisper_engine().warmup())
    yield
    warmup_task.cancel()


app = FastAPI(title="MockInt API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(ws_router)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
