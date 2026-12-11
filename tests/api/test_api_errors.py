from app.core.exceptions import JobFeedHTTPException


def test_exception_builds_envelope_with_default_message():
    exc = JobFeedHTTPException(404)
    assert exc.detail == {"error": {"code": 404, "message": "Not Found", "details": None}}
    exc = JobFeedHTTPException(400, "Bad city", details={"city": "x"}, metadata={"hint": "try Pune"})
    assert exc.detail["error"]["metadata"] == {"hint": "try Pune"}
    assert JobFeedHTTPException(418).message == "Unknown Error"


def test_missing_job_is_404_envelope(client):
    r = client.get("/jobs/J999")
    assert r.status_code == 404
    err = r.json()["error"]
    assert err["message"] == "Not Found"
    assert err["details"] == "No job with id 'J999'"
    assert err["metadata"] == {"job_id": "J999"}


def test_unknown_route_and_method_use_envelope(client):
    assert client.get("/nope").json()["error"]["code"] == 404
    r = client.post("/jobs")
    assert r.status_code == 405
    assert r.json()["error"]["message"] == "Method Not Allowed"


def test_bad_params_are_422_with_field_details(client):
    r = client.get("/jobs", params={"limit": 0, "cty": "Pune"})
    assert r.status_code == 422
    err = r.json()["error"]
    assert err["message"] == "Invalid request parameters"
    assert {d["field"] for d in err["details"]} == {"limit", "cty"}


def test_bad_bool_is_422(client):
    assert client.get("/jobs", params={"fresher_only": "maybe"}).status_code == 422
