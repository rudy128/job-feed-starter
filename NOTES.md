# Notes

- Broke: `normalize_city` matched aliases case-sensitively; "Delhi", "Gurgaon", "Navi Mumbai" (74 posts) never mapped.
- Broke: `min_years` took the last number, so "0-2 yrs" read as 2 and freshers dropped out.
- Broke: `dedupe` compared raw strings, so case and `?utm_source` reposts survived.
- Changed: lowercase alias lookup, lowest number wins, dedupe on company/title/city plus the URL without `utm_*`.
- Result: 325 posts, 300 unique, 206 fresher roles.
- Added: `search()`, a FastAPI `GET /jobs` with Swagger docs, and a Vite + React page in `web/`.
- Threw away: company/title/city-only dedupe (it deleted 69 real openings) and my first stdlib server.
- Left alone: some "Senior" titles are tagged Fresher; filtering on titles would be a guess.
