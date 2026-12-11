from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request, Response

from app.core.config import Settings, get_settings
from app.core.exceptions import JobFeedHTTPException
from app.models.job import CityCount, Job, JobQuery
from app.services.job_service import JobService, get_job_service
from app.utils.http_cache import apply_caching

router = APIRouter(tags=["jobs"])
Service = Annotated[JobService, Depends(get_job_service)]
Config = Annotated[Settings, Depends(get_settings)]


@router.get("/jobs", response_model=list[Job])
def list_jobs(query: Annotated[JobQuery, Query()], service: Service, settings: Config,
              request: Request, response: Response):
    if cached := apply_caching(request, response, service.data_version, settings):
        return cached
    matches = service.search(query.city, query.q, query.fresher_only)
    response.headers["X-Total-Count"] = str(len(matches))
    end = None if query.limit is None else query.offset + query.limit
    return matches[query.offset:end]


@router.get("/jobs/{job_id}", response_model=Job)
def get_job(job_id: str, service: Service, settings: Config, request: Request, response: Response):
    job = service.get(job_id)
    if job is None:
        raise JobFeedHTTPException(404, details=f"No job with id '{job_id}'", metadata={"job_id": job_id})
    return apply_caching(request, response, service.data_version, settings) or job


@router.get("/cities", response_model=list[CityCount])
def list_cities(service: Service, settings: Config, request: Request, response: Response,
                fresher_only: bool = True):
    return apply_caching(request, response, service.data_version, settings) or service.cities(fresher_only)
