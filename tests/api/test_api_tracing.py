import json

import pytest
from fastapi.testclient import TestClient
from loguru import logger

from app.core.logging import _json_sink
from app.utils.tracing import resolve_trace_id

TRACEPARENT = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"


@pytest.fixture
def records():
    captured = []
    sink = logger.add(lambda m: captured.append(m.record), level="DEBUG")
    yield captured
    logger.remove(sink)


def test_resolve_trace_id_prefers_traceparent_then_headers():
    assert resolve_trace_id({"traceparent": TRACEPARENT}) == "4bf92f3577b34da6a3ce929d0e0e4736"
    assert resolve_trace_id({"x-request-id": "req-12345678"}) == "req-12345678"
    generated = resolve_trace_id({"x-request-id": "bad id with spaces"})
    assert len(generated) == 32 and generated != resolve_trace_id({})


def test_trace_id_echoed_in_header_and_every_log_line(client, records):
    r = client.get("/jobs", params={"city": "Pune"}, headers={"traceparent": TRACEPARENT})
    assert r.headers["x-trace-id"] == "4bf92f3577b34da6a3ce929d0e0e4736"
    request_logs = [rec for rec in records if rec["extra"].get("trace_id") == r.headers["x-trace-id"]]
    messages = [rec["message"] for rec in request_logs]
    assert messages == ["request started", "search", "request finished"]
    finished = request_logs[-1]["extra"]
    assert finished["status"] == 200 and finished["path"] == "/jobs" and finished["duration_ms"] >= 0


def test_each_request_gets_its_own_trace_id(client):
    assert client.get("/health").headers["x-trace-id"] != client.get("/health").headers["x-trace-id"]


def test_error_body_carries_trace_id(client):
    r = client.get("/jobs/J999", headers={"x-request-id": "req-abcdef12"})
    assert r.json()["error"]["trace_id"] == "req-abcdef12" == r.headers["x-trace-id"]


def test_unhandled_error_is_500_envelope_and_logged(app, records):
    @app.get("/boom")
    def boom():
        raise RuntimeError("kaboom")

    app.router.routes.insert(0, app.router.routes.pop())  # ahead of the static mount at "/"

    with TestClient(app, raise_server_exceptions=False) as c:
        r = c.get("/boom")
    assert r.status_code == 500
    err = r.json()["error"]
    assert err["message"] == "Internal Server Error" and err["trace_id"] == r.headers["x-trace-id"]
    logged = [rec for rec in records if rec["extra"].get("trace_id") == err["trace_id"]]
    assert any(rec["message"] == "unhandled error" and rec["exception"] for rec in logged)
    assert logged[-1]["level"].name == "ERROR" and logged[-1]["extra"]["status"] == 500


def test_json_sink_writes_one_searchable_line(capsys):
    sink = logger.add(_json_sink, level="INFO")
    try:
        logger.bind(trace_id="t-1234567890").info("hello", status=200)
    finally:
        logger.remove(sink)
    line = json.loads(capsys.readouterr().out.strip().splitlines()[-1])
    assert line["trace_id"] == "t-1234567890" and line["msg"] == "hello" and line["status"] == 200
    assert "_kv" not in line
