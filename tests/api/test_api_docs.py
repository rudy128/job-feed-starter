def test_swagger_and_redoc_pages_load(client):
    assert "swagger-ui" in client.get("/docs").text
    assert client.get("/redoc").status_code == 200


def test_openapi_documents_every_endpoint_and_error_shape(client):
    spec = client.get("/openapi.json").json()
    assert set(spec["paths"]) == {"/jobs", "/jobs/{job_id}", "/cities", "/health"}
    jobs = spec["paths"]["/jobs"]["get"]
    assert jobs["summary"] == "Search jobs"
    assert {p["name"] for p in jobs["parameters"]} == {"city", "q", "fresher_only", "limit", "offset"}
    assert "X-Total-Count" in jobs["responses"]["200"]["headers"]
    for code in ("304", "422", "500"):
        assert code in jobs["responses"]
    assert jobs["responses"]["422"]["content"]["application/json"]["schema"]["$ref"].endswith("/ErrorResponse")
    assert "404" in spec["paths"]["/jobs/{job_id}"]["get"]["responses"]
    assert "HTTPValidationError" not in spec["components"]["schemas"]
    assert "trace_id" in spec["components"]["schemas"]["ErrorBody"]["properties"]
