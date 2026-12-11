from typing import Annotated

from fastapi import APIRouter, Depends, Response

from app.core.config import Settings, get_settings
from app.data.repository import JobRepository, get_repository
from app.models.health import Health
from app.routes.docs import SERVER_ERROR, TRACE_HEADER_DOC

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    response_model=Health,
    summary="Health check",
    description="Confirms the data loaded and reports which version is live. Never cached.",
    responses={200: {"description": "Service is up.", "headers": TRACE_HEADER_DOC}, **SERVER_ERROR},
)
def health(repo: Annotated[JobRepository, Depends(get_repository)],
           settings: Annotated[Settings, Depends(get_settings)], response: Response):
    response.headers["Cache-Control"] = "no-store"
    return Health(status="ok", version=settings.version, environment=settings.environment,
                  jobs_loaded=len(repo.jobs), data_version=repo.version)
