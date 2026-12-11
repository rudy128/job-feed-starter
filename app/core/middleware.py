"""Assigns a trace id to each request and logs its start, end and failures.

Pure ASGI rather than BaseHTTPMiddleware: no extra task per request, and
the trace id contextvar is visible to every layer below, including sync
endpoints that FastAPI runs in a thread.
"""
import json
from time import perf_counter

from loguru import logger
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.context import trace_id_var
from app.core.exceptions import JobFeedHTTPException
from app.utils.tracing import resolve_trace_id

TRACE_HEADER = "X-Trace-ID"


class RequestContextMiddleware:
    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = {k.decode("latin-1").lower(): v.decode("latin-1") for k, v in scope["headers"]}
        trace_id = resolve_trace_id(headers)
        token = trace_id_var.set(trace_id)
        started = perf_counter()
        status = 500
        response_started = False

        async def send_with_trace(message: Message) -> None:
            nonlocal status, response_started
            if message["type"] == "http.response.start":
                status = message["status"]
                response_started = True
                message["headers"] = [*message.get("headers", []), (TRACE_HEADER.lower().encode(), trace_id.encode())]
            await send(message)

        request = {
            "method": scope["method"],
            "path": scope["path"],
            "query": scope.get("query_string", b"").decode("latin-1"),
            "client_ip": headers.get("x-forwarded-for", "").split(",")[0].strip()
            or (scope.get("client") or ("-",))[0],
        }
        if "x-vercel-id" in headers:
            request["vercel_id"] = headers["x-vercel-id"]

        logger.debug("request started", **request)
        try:
            await self.app(scope, receive, send_with_trace)
        except Exception:
            logger.exception("unhandled error", **request)
            if not response_started:
                exc = JobFeedHTTPException(500, details="Something went wrong. Quote the trace_id when reporting it.")
                body = json.dumps({"error": {**exc.detail["error"], "trace_id": trace_id}}).encode()
                await send_with_trace({"type": "http.response.start", "status": 500,
                                       "headers": [(b"content-type", b"application/json"),
                                                   (b"content-length", str(len(body)).encode())]})
                await send({"type": "http.response.body", "body": body})
        finally:
            duration_ms = round((perf_counter() - started) * 1000, 2)
            level = "ERROR" if status >= 500 else "WARNING" if status >= 400 else "INFO"
            logger.log(level, "request finished", status=status, duration_ms=duration_ms, **request)
            trace_id_var.reset(token)


class HeadAsGetMiddleware:
    """Answer HEAD like GET without the body. FastAPI routes only register GET, and
    uptime checks and CDNs send HEAD."""

    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http" or scope["method"] != "HEAD":
            await self.app(scope, receive, send)
            return

        async def send_headers_only(message: Message) -> None:
            if message["type"] == "http.response.body":
                message = {**message, "body": b""}
            await send(message)

        await self.app({**scope, "method": "GET"}, receive, send_headers_only)
