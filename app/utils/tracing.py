"""Pick a trace id for a request: reuse the caller's if it sent one, else make one."""
import re
import uuid

_TRACEPARENT = re.compile(r"^[0-9a-f]{2}-([0-9a-f]{32})-[0-9a-f]{16}-[0-9a-f]{2}$")
_SAFE_ID = re.compile(r"^[A-Za-z0-9._:-]{8,128}$")


def resolve_trace_id(headers: dict[str, str]) -> str:
    """W3C traceparent first, then X-Trace-ID / X-Request-ID, then a new uuid4 hex."""
    match = _TRACEPARENT.match(headers.get("traceparent", "").strip().lower())
    if match and match.group(1) != "0" * 32:
        return match.group(1)
    for name in ("x-trace-id", "x-request-id"):
        value = headers.get(name, "").strip()
        if _SAFE_ID.match(value):
            return value
    return uuid.uuid4().hex
