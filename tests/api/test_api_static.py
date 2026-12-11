from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import create_app


def test_page_served_at_root_without_shadowing_api(client):
    r = client.get("/")
    assert r.status_code == 200 and 'fetch("/jobs")' in r.text
    assert client.get("/jobs").headers["content-type"] == "application/json"


def test_unknown_paths_and_methods_keep_error_shape_with_static_mounted(client):
    assert client.get("/nope.html").json()["error"]["code"] == 404
    assert client.post("/jobs").json()["error"]["code"] == 405


def test_static_mount_off_on_vercel(monkeypatch):
    monkeypatch.setattr(get_settings(), "serve_static", False)
    with TestClient(create_app()) as c:
        assert c.get("/").json()["error"]["code"] == 404
