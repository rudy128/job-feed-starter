"""OpenAPI text and shared response docs, kept out of the route bodies."""
from app.models.error import ErrorResponse

API_DESCRIPTION = """
Entry-level and internship openings from `data/jobs.json`, cleaned and deduplicated.

**Cleaning.** City names are normalized (`bangalore` becomes `Bengaluru`), experience
ranges are judged by their lowest number, and reposts that differ only in case or
`utm_*` tracking params are dropped.

**Errors.** Every error uses one shape:

```json
{"error": {"code": 404, "message": "Not Found", "details": "...", "trace_id": "..."}}
```

**Tracing.** Every response has an `X-Trace-ID` header. Send your own with
`traceparent`, `X-Trace-ID` or `X-Request-ID` to follow a request across services,
and quote it when reporting a problem.

**Caching.** Responses carry an `ETag`. Send it back in `If-None-Match` to get a `304`.
"""

OPENAPI_TAGS = [
    {"name": "jobs", "description": "Search the feed and look up single posts."},
    {"name": "health", "description": "Liveness and data version, for uptime checks."},
]

TRACE_HEADER_DOC = {"X-Trace-ID": {"description": "Id for this request in the logs.", "schema": {"type": "string"}}}
CACHE_HEADERS_DOC = {
    "ETag": {"description": "Changes when the data or query changes.", "schema": {"type": "string"}},
    "Cache-Control": {"description": "Browser and CDN cache lifetime.", "schema": {"type": "string"}},
}


def error(description: str) -> dict:
    return {"model": ErrorResponse, "description": description, "headers": TRACE_HEADER_DOC}


NOT_MODIFIED = {304: {"description": "Your cached copy (If-None-Match) is current. Empty body."}}
INVALID_PARAMS = {422: error("A query parameter is invalid or unknown. `details` lists each field.")}
SERVER_ERROR = {500: error("Unexpected failure. Quote `trace_id` when reporting it.")}
