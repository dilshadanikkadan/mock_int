"""REST routers, one module per resource."""

from fastapi import APIRouter

from mockint.api.routes import models, progress, sessions, skills

api_router = APIRouter(prefix="/api")
api_router.include_router(models.router)
api_router.include_router(skills.router)
api_router.include_router(progress.router)
api_router.include_router(sessions.router)
