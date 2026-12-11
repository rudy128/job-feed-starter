"""Error envelope, used to document error responses in OpenAPI."""
from typing import Any

from pydantic import BaseModel, Field


class ErrorBody(BaseModel):
    code: int = Field(examples=[404])
    message: str = Field(examples=["Not Found"])
    details: Any = Field(None, examples=["No job with id 'J999'"])
    metadata: dict[str, Any] | None = None


class ErrorResponse(BaseModel):
    error: ErrorBody
