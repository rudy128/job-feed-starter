"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json, re
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

CITY_ALIASES = {"bangalore": "Bengaluru", "gurgaon": "Gurugram", "delhi": "New Delhi", "navi mumbai": "Mumbai"}

def load(path="data/jobs.json"):
    with open(path) as f:
        return json.load(f)

def normalize_city(city):
    c = city.strip()
    return CITY_ALIASES.get(c.lower(), c.title())

def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(int(n) for n in nums) if nums else None

def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1

def canonical_url(url):
    """Drop utm_* tracking params and the fragment so reposts share one URL."""
    parts = urlsplit(url.strip())
    query = [(k, v) for k, v in parse_qsl(parts.query) if not k.lower().startswith("utm_")]
    return urlunsplit((parts.scheme, parts.netloc.lower(), parts.path, urlencode(query), ""))

def dedupe(jobs):
    """Remove the same post listed twice: same company, title, city and URL,
    ignoring case, city aliases and tracking params. Posts that share
    company/title/city but have their own URL are different openings."""
    seen, out = set(), []
    for j in jobs:
        k = (j["company"].strip().lower(), j["title"].strip().lower(),
             normalize_city(j["city"]).lower(), canonical_url(j.get("url", "")))
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out

def clean(jobs):
    """Deduped posts with city names normalized."""
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(jobs)]

def fresher_feed(jobs):
    return [j for j in clean(jobs) if is_fresher(j)]

def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter by city (aliases and case ignored) and a title substring, newest first."""
    pool = fresher_feed(jobs) if fresher_only else clean(jobs)
    if city and city.strip():
        target = normalize_city(city)
        pool = [j for j in pool if j["city"] == target]
    if role_contains and role_contains.strip():
        q = role_contains.strip().lower()
        pool = [j for j in pool if q in j["title"].lower()]
    return sorted(pool, key=lambda j: j["posted_on"], reverse=True)
