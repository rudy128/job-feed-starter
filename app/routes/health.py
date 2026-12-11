from typing import Annotated

from fastapi import APIRouter, Depends, Response

from app.core.config import Settings, get_settings
from app.data.repository import JobRepository, get_repository
from app.models.health import Health

router = APIRouter(tags=["health"])


@router.get("/health", response_model=Health)
def health(repo: Annotated[JobRepository, Depends(get_repository)],
           settings: Annotated[Settings, Depends(get_settings)], response: Response):
    response.headers["Cache-Control"] = "no-store"
    return Health(status="ok", version=settings.version, environment=settings.environment,
                  jobs_loaded=len(repo.jobs), data_version=repo.version)
