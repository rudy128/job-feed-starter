# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.

## Setup and tests

Dependencies are managed with [uv](https://docs.astral.sh/uv/). `uv sync` creates `.venv` with Python 3.12 and the dev tools.

```sh
uv sync
uv run pytest -q
```

## API

```sh
python -m jobfeed.server --port 8000
curl 'http://127.0.0.1:8000/jobs?city=Pune&q=analyst'
```

Returns JSON, newest first. Add `fresher_only=false` to include every post.

## Web page

`index.html` reads `data/jobs.json` directly. Serve the repo root over HTTP, for example `python -m http.server`, then open http://localhost:8000.

See `ISSUE.md` for the task and `NOTES.md` for what changed.
