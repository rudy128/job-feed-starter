import pytest

from jobfeed.feed import load, search


def ids(resp):
    return [j["id"] for j in resp.json()]


def test_jobs_defaults_to_freshers_newest_first(client):
    r = client.get("/jobs")
    assert r.status_code == 200
    assert ids(r) == ["3", "4", "1"]
    assert r.headers["x-total-count"] == "3"


def test_jobs_filters_by_city_alias_and_title(client):
    assert ids(client.get("/jobs", params={"city": "Bangalore"})) == ["1"]
    assert ids(client.get("/jobs", params={"city": "pune", "q": "analyst"})) == ["4"]
    assert ids(client.get("/jobs", params={"city": " ", "q": ""})) == ["3", "4", "1"]


def test_jobs_fresher_only_false(client):
    assert ids(client.get("/jobs", params={"fresher_only": "false"})) == ["3", "4", "2", "1"]


def test_jobs_pagination(client):
    r = client.get("/jobs", params={"limit": 2, "offset": 1})
    assert ids(r) == ["4", "1"]
    assert r.headers["x-total-count"] == "3"


def test_job_by_id(client):
    assert client.get("/jobs/4").json()["city"] == "Pune"


def test_cities(client):
    assert client.get("/cities").json() == [{"city": "Pune", "count": 2}, {"city": "Bengaluru", "count": 1}]


def test_health(client):
    body = client.get("/health").json()
    assert body["status"] == "ok" and body["jobs_loaded"] == 4 and body["data_version"] == "test"


@pytest.mark.parametrize("params", [
    {}, {"city": "Pune"}, {"city": "bangalore", "q": "analyst"}, {"q": "intern"},
    {"city": "Delhi", "fresher_only": False}, {"city": "Atlantis"},
])
def test_api_matches_library_search_on_real_data(real_client, params):
    expected = [j["id"] for j in search(load("data/jobs.json"), params.get("city"), params.get("q"),
                                        params.get("fresher_only", True))]
    assert ids(real_client.get("/jobs", params=params)) == expected


def test_head_returns_get_headers_without_body(client):
    get, head = client.get("/jobs"), client.head("/jobs")
    assert head.status_code == 200 and head.content == b""
    assert head.headers["x-total-count"] == get.headers["x-total-count"]
    assert client.head("/health").status_code == 200
