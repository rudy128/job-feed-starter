"""Error envelope, used to document error responses in OpenAPI."""
from typing import Any

from pydantic import BaseModel, Field


class ErrorBody(BaseModel):
    code: int = Field(examples=[404])
    message: str = Field(examples=["Not Found"])
    details: Any = Field(None, examples=["No job with id 'J999'"])
    metadata: dict[str, Any] | None = None
    trace_id: str = Field(description="Same value as the X-Trace-ID header. Search the logs for it.",
                          examples=["4bf92f3577b34da6a3ce929d0e0e4736"])


class ErrorResponse(BaseModel):
    error: ErrorBody
