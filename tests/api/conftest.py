import pytest
from fastapi.testclient import TestClient

from app.data.repository import JobRepository, get_repository
from app.main import create_app

ROWS = [
    {"id": "1", "company": "A", "title": "Data Analyst", "city": "bangalore",
     "experience": "0-2 yrs", "posted_on": "2026-11-02", "url": "https://x/1"},
    {"id": "2", "company": "B", "title": "Senior Data Analyst", "city": "Bengaluru",
     "experience": "5+ years", "posted_on": "2026-11-05", "url": "https://x/2"},
    {"id": "3", "company": "C", "title": "Marketing Intern", "city": "PUNE",
     "experience": "Internship", "posted_on": "2026-11-09", "url": "https://x/3"},
    {"id": "4", "company": "D", "title": "DATA ANALYST", "city": "Pune",
     "experience": "Fresher", "posted_on": "2026-11-07", "url": "https://x/4"},
    {"id": "5", "company": "D", "title": "data analyst", "city": "pune",
     "experience": "Fresher", "posted_on": "2026-11-07", "url": "https://x/4?utm_source=feed"},
    {"id": "bad", "company": "", "title": "No company", "city": "Pune",
     "experience": "Fresher", "posted_on": "not-a-date"},
]


@pytest.fixture
def repo():
    return JobRepository.from_rows(ROWS, version="test")


@pytest.fixture
def app(repo):
    app = create_app()
    app.dependency_overrides[get_repository] = lambda: repo
    return app


@pytest.fixture
def client(app):
    with TestClient(app) as c:
        yield c


@pytest.fixture
def real_client():
    """App wired to the real data/jobs.json."""
    with TestClient(create_app()) as c:
        yield c
