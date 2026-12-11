# job-feed-starter (practice repo for a hiring task)

A fresher job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts), a FastAPI app serves it, and `public/index.html` shows it.

## Setup and tests

Dependencies are managed with [uv](https://docs.astral.sh/uv/). `uv sync` creates `.venv` with Python 3.12 and the dev tools.

```sh
uv sync
uv run pytest -q
```

## Run

```sh
uv run uvicorn app.main:app --reload
```

- Page: http://localhost:8000
- Swagger UI: http://localhost:8000/docs (ReDoc at `/redoc`)
- API: `curl 'http://localhost:8000/jobs?city=Pune&q=analyst'`

| Endpoint | What it returns |
| --- | --- |
| `GET /jobs?city=&q=&fresher_only=&limit=&offset=` | Matching posts, newest first. Total in `X-Total-Count`. |
| `GET /jobs/{id}` | One post, or a 404 error. |
| `GET /cities` | Cities with post counts. |
| `GET /health` | Status and data version. |

Errors always look like `{"error": {"code", "message", "details", "trace_id"}}`.

## Logs and tracing

Every request gets a trace id: from `traceparent`, `X-Trace-ID` or `X-Request-ID` if sent, otherwise a new one. It comes back in the `X-Trace-ID` header and error bodies, and every log line for that request carries it. Search the id in the logs to see the whole request.

| Env var | Default | Effect |
| --- | --- | --- |
| `LOG_LEVEL` | `INFO` | `DEBUG` adds request-start and search lines. |
| `LOG_JSON` | on for Vercel | One JSON object per line instead of colored text. |
| `CORS_ORIGINS` | `*` | Comma-separated allowed origins. |
| `SERVE_STATIC` | off on Vercel | Serve `public/` from the app. |

## Layout

```
app/
  main.py        app factory, middleware, routers (Vercel entrypoint)
  core/          settings, loguru setup, trace middleware, error class
  models/        pydantic request and response models
  data/          repository: loads and indexes jobs.json once per process
  services/      search, lookup and city counts
  routes/        HTTP endpoints and their OpenAPI docs
  utils/         ETag/cache headers, trace id parsing
jobfeed/feed.py  cleaning rules, shared by the app and the hidden tests
public/          static page, served by Vercel's CDN
```

## Deploy

Import the repo in Vercel. It detects `app/main.py`, installs from `pyproject.toml` + `uv.lock`, serves `public/` from its CDN and bundles `data/` per `vercel.json`.

See `ISSUE.md` for the task and `NOTES.md` for what changed.
