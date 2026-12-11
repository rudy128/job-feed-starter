"""ETag and Cache-Control helpers.

The data only changes on deploy, so a response is fully described by the
data version plus the query. Vercel's CDN honors s-maxage and purges its
cache on every deploy, so most requests never reach the function.
"""
import hashlib

from fastapi import Request, Response

from app.core.config import Settings


def make_etag(data_version: str, request: Request) -> str:
    canonical = "&".join(f"{k}={v}" for k, v in sorted(request.query_params.multi_items()))
    digest = hashlib.sha1(f"{request.url.path}?{canonical}".encode()).hexdigest()[:12]
    return f'W/"{data_version}-{digest}"'


def cache_control(settings: Settings) -> str:
    return (f"public, max-age={settings.cache_max_age}, s-maxage={settings.cache_s_maxage}, "
            f"stale-while-revalidate={settings.cache_swr}")


def is_not_modified(request: Request, etag: str) -> bool:
    header = request.headers.get("if-none-match")
    if not header:
        return False
    tags = {t.strip().removeprefix("W/") for t in header.split(",")}
    return "*" in tags or etag.removeprefix("W/") in tags


def apply_caching(request: Request, response: Response, data_version: str, settings: Settings) -> Response | None:
    """Sets cache headers on `response`. Returns a 304 to send instead if the client's copy is current."""
    etag = make_etag(data_version, request)
    headers = {"ETag": etag, "Cache-Control": cache_control(settings)}
    if is_not_modified(request, etag):
        return Response(status_code=304, headers=headers)
    response.headers.update(headers)
    return None
