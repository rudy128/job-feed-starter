"""App settings, read once from the environment."""
import os
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[2]


def _env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    return default if value is None else value.strip().lower() in ("1", "true", "yes", "on")


class Settings(BaseModel):
    app_name: str = "Job Feed API"
    version: str = "1.0.0"
    environment: str = Field(default_factory=lambda: os.getenv("VERCEL_ENV") or os.getenv("APP_ENV", "local"))
    data_path: Path = Field(default_factory=lambda: Path(os.getenv("JOBS_DATA_PATH", ROOT / "data" / "jobs.json")))
    log_level: str = Field(default_factory=lambda: os.getenv("LOG_LEVEL", "INFO").upper())
    # JSON lines on Vercel so logs can be searched by trace_id; readable lines locally.
    log_json: bool = Field(default_factory=lambda: _env_bool("LOG_JSON", default=bool(os.getenv("VERCEL"))))
    # Vercel serves public/ from its CDN; locally the app serves it so one command runs everything.
    serve_static: bool = Field(default_factory=lambda: _env_bool("SERVE_STATIC", default=not os.getenv("VERCEL")))
    static_dir: Path = ROOT / "public"
    cors_origins: list[str] = Field(default_factory=lambda: os.getenv("CORS_ORIGINS", "*").split(","))
    # Browser cache, CDN cache, and how long the CDN may serve stale while refetching.
    cache_max_age: int = 60
    cache_s_maxage: int = 3600
    cache_swr: int = 86400


@lru_cache
def get_settings() -> Settings:
    return Settings()
