"""Loads data/jobs.json once per process and keeps the cleaned feed in memory.

Cleaning, sorting and grouping by city happen here at load time, so a
request only picks a precomputed list and filters it by title.
"""
import hashlib
import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from time import perf_counter

from loguru import logger
from pydantic import ValidationError

from app.core.config import get_settings
from app.models.job import Job, RawJob
from jobfeed.feed import clean, is_fresher, min_years


def _group_by_city(jobs: tuple[Job, ...]) -> dict[str, tuple[Job, ...]]:
    groups: dict[str, list[Job]] = {}
    for job in jobs:
        groups.setdefault(job.city, []).append(job)
    return {city: tuple(items) for city, items in groups.items()}


@dataclass(frozen=True)
class JobRepository:
    jobs: tuple[Job, ...]           # every unique post, newest first
    freshers: tuple[Job, ...]       # subset that accepts 0-1 years, newest first
    by_city: dict[str, tuple[Job, ...]]
    freshers_by_city: dict[str, tuple[Job, ...]]
    by_id: dict[str, Job]
    version: str
    skipped: int = 0

    @classmethod
    def from_rows(cls, rows: list[dict], version: str = "inline") -> "JobRepository":
        valid, skipped = [], 0
        for row in rows:
            try:
                valid.append(RawJob.model_validate(row).model_dump(mode="json"))
            except ValidationError as exc:
                skipped += 1
                logger.warning("skipped invalid job row", row_id=row.get("id"), errors=exc.error_count())
        cleaned = sorted(clean(valid), key=lambda j: j["posted_on"], reverse=True)
        jobs = tuple(Job(**j, min_years=min_years(j["experience"])) for j in cleaned)
        freshers = tuple(j for j, raw in zip(jobs, cleaned) if is_fresher(raw))
        return cls(
            jobs=jobs,
            freshers=freshers,
            by_city=_group_by_city(jobs),
            freshers_by_city=_group_by_city(freshers),
            by_id={j.id: j for j in jobs},
            version=version,
            skipped=skipped,
        )

    @classmethod
    def from_file(cls, path: Path) -> "JobRepository":
        raw = path.read_bytes()
        return cls.from_rows(json.loads(raw), version=hashlib.sha256(raw).hexdigest()[:16])


@lru_cache
def get_repository() -> JobRepository:
    """One repository per process. Warm Vercel instances reuse it across requests."""
    path = get_settings().data_path
    started = perf_counter()
    repo = JobRepository.from_file(path)
    logger.info("jobs loaded", path=str(path), jobs=len(repo.jobs), freshers=len(repo.freshers),
                skipped=repo.skipped, data_version=repo.version,
                load_ms=round((perf_counter() - started) * 1000, 2))
    return repo
