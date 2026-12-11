"""FastAPI entrypoint. Vercel picks up `app` from this file automatically."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from loguru import logger

from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import setup_logging
from app.core.middleware import TRACE_HEADER, HeadAsGetMiddleware, RequestContextMiddleware
from app.data.repository import get_repository
from app.routes import health, jobs
from app.routes.docs import API_DESCRIPTION, OPENAPI_TAGS


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    logger.info("startup", version=settings.version, environment=settings.environment)
    get_repository()  # load and clean the data before the first request
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    setup_logging(settings.log_level, settings.log_json)
    app = FastAPI(
        title=settings.app_name,
        version=settings.version,
        summary="Fresher job feed: search, look up and list cities.",
        description=API_DESCRIPTION,
        openapi_tags=OPENAPI_TAGS,
        docs_url="/docs",
        redoc_url="/redoc",
        swagger_ui_parameters={"displayRequestDuration": True, "tryItOutEnabled": True},
        lifespan=lifespan,
    )
    app.add_middleware(GZipMiddleware, minimum_size=1024)
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["GET"],
                       expose_headers=["X-Total-Count", "ETag", TRACE_HEADER])
    app.add_middleware(HeadAsGetMiddleware)
    app.add_middleware(RequestContextMiddleware)  # added last, so it wraps everything
    register_exception_handlers(app)
    app.include_router(jobs.router)
    app.include_router(health.router)
    if settings.serve_static and settings.static_dir.is_dir():
        app.mount("/", StaticFiles(directory=settings.static_dir, html=True), name="web")  # after routes, so routes win
    return app


app = create_app()
