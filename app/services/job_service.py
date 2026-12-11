"""Business rules for searching jobs. No HTTP here."""
from fastapi import Depends
from loguru import logger

from app.data.repository import JobRepository, get_repository
from app.models.job import CityCount, Job
from jobfeed.feed import normalize_city


class JobService:
    def __init__(self, repo: JobRepository):
        self.repo = repo

    @property
    def data_version(self) -> str:
        return self.repo.version

    def search(self, city: str | None = None, q: str | None = None, fresher_only: bool = True) -> list[Job]:
        """Same results as jobfeed.feed.search(), served from precomputed lists."""
        if city:
            groups = self.repo.freshers_by_city if fresher_only else self.repo.by_city
            pool = groups.get(normalize_city(city), ())
        else:
            pool = self.repo.freshers if fresher_only else self.repo.jobs
        if q:
            needle = q.lower()
            pool = [j for j in pool if needle in j.title.lower()]
        logger.debug("search", city=city, q=q, fresher_only=fresher_only, matches=len(pool))
        return list(pool)

    def get(self, job_id: str) -> Job | None:
        return self.repo.by_id.get(job_id)

    def cities(self, fresher_only: bool = True) -> list[CityCount]:
        groups = self.repo.freshers_by_city if fresher_only else self.repo.by_city
        counts = [CityCount(city=c, count=len(js)) for c, js in groups.items()]
        return sorted(counts, key=lambda c: (-c.count, c.city))


def get_job_service(repo: JobRepository = Depends(get_repository)) -> JobService:
    return JobService(repo)
