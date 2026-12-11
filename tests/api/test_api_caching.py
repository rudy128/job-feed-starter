def test_list_sets_etag_and_cdn_cache_headers(client):
    r = client.get("/jobs", params={"city": "Pune"})
    assert r.headers["etag"].startswith('W/"test-')
    assert "s-maxage=" in r.headers["cache-control"] and "public" in r.headers["cache-control"]


def test_matching_if_none_match_returns_304_without_body(client):
    etag = client.get("/jobs", params={"city": "Pune"}).headers["etag"]
    r = client.get("/jobs", params={"city": "Pune"}, headers={"If-None-Match": etag})
    assert r.status_code == 304 and r.content == b"" and r.headers["etag"] == etag


def test_etag_ignores_param_order_but_not_values(client):
    a = client.get("/jobs?city=Pune&q=analyst").headers["etag"]
    assert client.get("/jobs?q=analyst&city=Pune").headers["etag"] == a
    assert client.get("/jobs?city=Pune&q=intern").headers["etag"] != a


def test_detail_and_cities_are_cacheable(client):
    for path in ("/jobs/4", "/cities"):
        etag = client.get(path).headers["etag"]
        assert client.get(path, headers={"If-None-Match": etag}).status_code == 304


def test_errors_and_health_are_not_cached(client):
    assert "etag" not in client.get("/jobs/J999").headers
    assert client.get("/health").headers["cache-control"] == "no-store"
