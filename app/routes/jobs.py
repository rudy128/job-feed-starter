from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response

from app.core.exceptions import JobFeedHTTPException

from app.models.job import CityCount, Job, JobQuery
from app.services.job_service import JobService, get_job_service

router = APIRouter(tags=["jobs"])
Service = Annotated[JobService, Depends(get_job_service)]


@router.get("/jobs", response_model=list[Job])
def list_jobs(query: Annotated[JobQuery, Query()], service: Service, response: Response):
    matches = service.search(query.city, query.q, query.fresher_only)
    response.headers["X-Total-Count"] = str(len(matches))
    end = None if query.limit is None else query.offset + query.limit
    return matches[query.offset:end]


@router.get("/jobs/{job_id}", response_model=Job)
def get_job(job_id: str, service: Service):
    job = service.get(job_id)
    if job is None:
        raise JobFeedHTTPException(404, details=f"No job with id '{job_id}'", metadata={"job_id": job_id})
    return job


@router.get("/cities", response_model=list[CityCount])
def list_cities(service: Service, fresher_only: bool = True):
    return service.cities(fresher_only)
