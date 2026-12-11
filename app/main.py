"""FastAPI entrypoint. Vercel picks up `app` from this file automatically."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.data.repository import get_repository
from app.routes import health, jobs


@asynccontextmanager
async def lifespan(_: FastAPI):
    get_repository()  # load and clean the data before the first request
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version=settings.version, lifespan=lifespan)
    app.add_middleware(GZipMiddleware, minimum_size=1024)
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["GET"],
                       expose_headers=["X-Total-Count"])
    register_exception_handlers(app)
    app.include_router(jobs.router)
    app.include_router(health.router)
    return app


app = create_app()
