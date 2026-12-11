# job-feed-starter (practice repo for a hiring task)

A fresher job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts), a FastAPI app serves it, and a Vite + React job board in `web/` shows it.

## Setup and tests

Dependencies are managed with [uv](https://docs.astral.sh/uv/). `uv sync` creates `.venv` with Python 3.12 and the dev tools.

```sh
uv sync
uv run pytest -q
```

## Run

```sh
cd web && pnpm install && pnpm build:local && cd ..   # builds the job board into public/
uv run uvicorn app.main:app --reload
```

- Job board: http://localhost:8000
- Swagger UI: http://localhost:8000/docs (ReDoc at `/redoc`)
- API: `curl 'http://localhost:8000/jobs?city=Pune&q=analyst'`

| Endpoint | What it returns |
| --- | --- |
| `GET /jobs?city=&q=&fresher_only=&limit=&offset=` | Matching posts, newest first. Total in `X-Total-Count`. |
| `GET /jobs/{id}` | One post, or a 404 error. |
| `GET /cities` | Cities with post counts. |
| `GET /health` | Status and data version. |

Errors always look like `{"error": {"code", "message", "details", "trace_id"}}`.

## Frontend

`web/` is React 19 + TypeScript, Tailwind v4, shadcn/ui and Motion. It has an animated landing page; searching moves the search bar into the header and animates results in; a job opens in a bottom drawer. Past searches are saved in the browser and suggested as you type.

For hot reload, keep uvicorn running and start Vite. It proxies the API routes to `:8000`:

```sh
cd web && pnpm dev   # http://localhost:5173
```

The backend URL comes from `VITE_API_URL` (see `web/.env.example`). Leave it empty to call the API on the same origin. Unknown paths show a 404 page, and a crash shows an error page with a reload button.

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
web/             React job board source (Vite, shadcn)
public/          local build of web/ (`pnpm build:local`), served by uvicorn (not tracked)
```

## Deploy

One Vercel project with two services (Vercel Services, currently in Beta), defined in `vercel.json`:

| Service | Root | Public paths |
| --- | --- | --- |
| `api` (FastAPI) | repo root | `/jobs`, `/jobs/{id}`, `/cities`, `/health`, `/docs`, `/redoc`, `/openapi.json` |
| `web` (Vite) | `web/` | everything else; unknown paths load the app, which shows its 404 page |

Import the repo in Vercel and deploy; no environment variables are needed. The frontend calls the API on the same domain, so `VITE_API_URL` stays empty. Set it only if the API lives on another domain. `vercel dev` runs both services locally. There are no service bindings, because neither service calls the other from server code.

See `ISSUE.md` for the task and `NOTES.md` for what changed.
