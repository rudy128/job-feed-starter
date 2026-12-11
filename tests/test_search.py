from jobfeed.feed import search

JOBS = [
    {"id": "1", "company": "A", "title": "Data Analyst", "city": "bangalore",
     "experience": "0-2 yrs", "posted_on": "2026-11-02", "url": "https://x/1"},
    {"id": "2", "company": "B", "title": "Senior Data Analyst", "city": "Bengaluru",
     "experience": "5+ years", "posted_on": "2026-11-05", "url": "https://x/2"},
    {"id": "3", "company": "C", "title": "Marketing Intern", "city": "PUNE",
     "experience": "Internship", "posted_on": "2026-11-09", "url": "https://x/3"},
    {"id": "4", "company": "D", "title": "DATA ANALYST", "city": "Pune",
     "experience": "Fresher", "posted_on": "2026-11-07", "url": "https://x/4"},
]

def ids(jobs):
    return [j["id"] for j in jobs]

def test_defaults_to_freshers_newest_first():
    assert ids(search(JOBS)) == ["3", "4", "1"]

def test_city_matches_aliases_and_case():
    assert ids(search(JOBS, city="Bangalore")) == ["1"]
    assert ids(search(JOBS, city="pune")) == ["3", "4"]

def test_role_contains_ignores_case():
    assert ids(search(JOBS, role_contains="analyst")) == ["4", "1"]

def test_fresher_only_false_keeps_senior_posts():
    assert ids(search(JOBS, city="bengaluru", role_contains="analyst", fresher_only=False)) == ["2", "1"]

def test_blank_filters_are_ignored():
    assert ids(search(JOBS, city="", role_contains="  ")) == ["3", "4", "1"]
