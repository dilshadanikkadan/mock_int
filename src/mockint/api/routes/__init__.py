"""REST routers, one module per resource."""

from fastapi import APIRouter

from mockint.api.routes import models, plans, progress, sessions

api_router = APIRouter(prefix="/api")
api_router.include_router(models.router)
api_router.include_router(plans.router)
api_router.include_router(progress.router)
api_router.include_router(sessions.router)
