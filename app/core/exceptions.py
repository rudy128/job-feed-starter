"""One error shape for every failure: {"error": {"code", "message", "details", ...}}."""
from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class JobFeedHTTPException(HTTPException):
    def __init__(
        self,
        status_code: int,
        message: str | None = None,
        details: Any = None,
        metadata: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
    ):
        self.message = message or self._get_default_message(status_code)
        self.details = details
        self.metadata = metadata or {}

        content: dict[str, Any] = {
            "error": {
                "code": status_code,
                "message": self.message,
                "details": details,
            }
        }
        if metadata:
            content["error"]["metadata"] = metadata

        super().__init__(status_code=status_code, detail=content, headers=headers)

    @staticmethod
    def _get_default_message(status_code: int) -> str:
        return {
            400: "Bad Request",
            401: "Unauthorized",
            403: "Forbidden",
            404: "Not Found",
            405: "Method Not Allowed",
            422: "Unprocessable Entity",
            429: "Too Many Requests",
            500: "Internal Server Error",
            503: "Service Unavailable",
        }.get(status_code, "Unknown Error")


def error_response(exc: JobFeedHTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=exc.detail, headers=exc.headers)


async def _app_error(_: Request, exc: JobFeedHTTPException) -> JSONResponse:
    return error_response(exc)


async def _http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
    # Router-level errors (unknown path, wrong method) arrive as plain HTTPExceptions.
    default_phrase = HTTPStatus(exc.status_code).phrase
    details = None if exc.detail == default_phrase else exc.detail
    return error_response(JobFeedHTTPException(exc.status_code, details=details, headers=exc.headers))


async def _validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    details = [
        {
            "field": ".".join(str(part) for part in err["loc"] if part not in ("query", "path", "body")),
            "message": err["msg"],
            "type": err["type"],
        }
        for err in exc.errors()
    ]
    return error_response(JobFeedHTTPException(422, message="Invalid request parameters", details=details))


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(JobFeedHTTPException, _app_error)
    app.add_exception_handler(StarletteHTTPException, _http_error)
    app.add_exception_handler(RequestValidationError, _validation_error)
