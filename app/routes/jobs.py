from typing import Annotated

from fastapi import APIRouter, Depends, Path, Query, Request, Response

from app.core.config import Settings, get_settings
from app.core.exceptions import JobFeedHTTPException
from app.models.job import CityCount, Job, JobQuery
from app.routes.docs import CACHE_HEADERS_DOC, INVALID_PARAMS, NOT_MODIFIED, SERVER_ERROR, TRACE_HEADER_DOC, error
from app.services.job_service import JobService, get_job_service
from app.utils.http_cache import apply_caching

router = APIRouter(tags=["jobs"], responses={**SERVER_ERROR})
Service = Annotated[JobService, Depends(get_job_service)]
Config = Annotated[Settings, Depends(get_settings)]


@router.get(
    "/jobs",
    response_model=list[Job],
    summary="Search jobs",
    description="Filter by city and role, newest first. Fresher posts only unless `fresher_only=false`. "
                "Omit `limit` to get every match; `X-Total-Count` always holds the full count.",
    responses={
        200: {"description": "Matching posts, newest first.",
              "headers": {"X-Total-Count": {"description": "Matches before limit/offset.", "schema": {"type": "integer"}},
                          **CACHE_HEADERS_DOC, **TRACE_HEADER_DOC}},
        **NOT_MODIFIED,
        **INVALID_PARAMS,
    },
)
def list_jobs(query: Annotated[JobQuery, Query()], service: Service, settings: Config,
              request: Request, response: Response):
    if cached := apply_caching(request, response, service.data_version, settings):
        return cached
    matches = service.search(query.city, query.q, query.fresher_only)
    response.headers["X-Total-Count"] = str(len(matches))
    end = None if query.limit is None else query.offset + query.limit
    return matches[query.offset:end]


@router.get(
    "/jobs/{job_id}",
    response_model=Job,
    summary="Get one job",
    description="Look up a post by id. Duplicate reposts were merged, so their ids return 404.",
    responses={
        200: {"description": "The post.", "headers": {**CACHE_HEADERS_DOC, **TRACE_HEADER_DOC}},
        **NOT_MODIFIED,
        404: error("No post with this id."),
        **INVALID_PARAMS,
    },
)
def get_job(job_id: Annotated[str, Path(description="Post id.", examples=["J006"], max_length=32)],
            service: Service, settings: Config, request: Request, response: Response):
    job = service.get(job_id)
    if job is None:
        raise JobFeedHTTPException(404, details=f"No job with id '{job_id}'", metadata={"job_id": job_id})
    return apply_caching(request, response, service.data_version, settings) or job


@router.get(
    "/cities",
    response_model=list[CityCount],
    summary="List cities",
    description="Normalized city names with their post counts, most posts first. Handy for a city filter.",
    responses={
        200: {"description": "Cities and counts.", "headers": {**CACHE_HEADERS_DOC, **TRACE_HEADER_DOC}},
        **NOT_MODIFIED,
        **INVALID_PARAMS,
    },
)
def list_cities(service: Service, settings: Config, request: Request, response: Response,
                fresher_only: Annotated[bool, Query(description="Count fresher posts only.")] = True):
    return apply_caching(request, response, service.data_version, settings) or service.cities(fresher_only)
