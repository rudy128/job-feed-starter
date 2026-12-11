# Notes

**Broke.** `normalize_city` looked up aliases before lowercasing, so "Bangalore" and "Gurgaon" never mapped. `min_years` took the last number, so "0-2 yrs" read as 2 and freshers dropped out. `dedupe` compared raw strings, so "DATA ANALYST" in "pune" with `?utm_source=feed` survived. `pytest -q` couldn't import the package at all.
**Changed.** Lowercase alias lookup, minimum of the numbers, and a dedupe key of lowercased company and title, alias-normalized city, and the URL without `utm_*`. That leaves 300 unique posts, 206 for freshers. Added `search()`, a stdlib `GET /jobs` (`python -m jobfeed.server`), a static `index.html`, and a pyproject so the venv setup works.
**Threw away.** Deduping on company/title/city alone, like the old docstring said. On this data it deletes 69 real openings that have their own URL, date and experience. I also dropped Flask, since one endpoint didn't need it.
**Left alone.** Some "Senior Software Engineer" posts are tagged Fresher or Internship. That looks like bad data, but filtering on titles would be a guess, so they stay in the feed.
**Watch out.** `index.html` copies the cleaning rules from `feed.py` in JS. Change one, change both.
