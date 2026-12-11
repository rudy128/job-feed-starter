import json, threading
from urllib.error import HTTPError
from urllib.request import urlopen

import pytest

from jobfeed.server import make_server

JOBS = [
    {"id": "1", "company": "A", "title": "Data Analyst", "city": "PUNE",
     "experience": "Fresher", "posted_on": "2026-11-02", "url": "https://x/1"},
    {"id": "2", "company": "B", "title": "Business Analyst", "city": "Pune",
     "experience": "0-1 years", "posted_on": "2026-11-08", "url": "https://x/2"},
    {"id": "3", "company": "C", "title": "Data Analyst", "city": "Pune",
     "experience": "5+ years", "posted_on": "2026-11-09", "url": "https://x/3"},
    {"id": "4", "company": "D", "title": "Data Analyst", "city": "Hyderabad",
     "experience": "Fresher", "posted_on": "2026-11-10", "url": "https://x/4"},
]

@pytest.fixture
def base():
    server = make_server(JOBS, port=0)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()
    server.server_close()

def get(url):
    with urlopen(url) as r:
        assert r.headers["Content-Type"] == "application/json"
        return json.load(r)

def test_jobs_filters_and_sorts_newest_first(base):
    assert [j["id"] for j in get(f"{base}/jobs?city=Pune&q=analyst")] == ["2", "1"]

def test_jobs_can_include_non_freshers(base):
    assert [j["id"] for j in get(f"{base}/jobs?city=pune&fresher_only=false")] == ["3", "2", "1"]

def test_unknown_path_is_404(base):
    with pytest.raises(HTTPError) as e:
        urlopen(f"{base}/nope")
    assert e.value.code == 404
