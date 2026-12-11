from app.services.job_service import JobService


def test_repository_skips_invalid_rows_and_dedupes(repo):
    assert repo.skipped == 1
    assert [j.id for j in repo.jobs] == ["3", "4", "2", "1"]
    assert [j.id for j in repo.freshers] == ["3", "4", "1"]


def test_repository_groups_by_normalized_city(repo):
    assert sorted(repo.by_city) == ["Bengaluru", "Pune"]
    assert [j.id for j in repo.freshers_by_city["Bengaluru"]] == ["1"]


def test_service_search_and_cities(repo):
    service = JobService(repo)
    assert [j.id for j in service.search(city="bangalore")] == ["1"]
    assert [j.id for j in service.search(q="ANALYST", fresher_only=False)] == ["4", "2", "1"]
    assert service.get("4").min_years == 0
    assert service.get("nope") is None
    assert [(c.city, c.count) for c in service.cities()] == [("Pune", 2), ("Bengaluru", 1)]
