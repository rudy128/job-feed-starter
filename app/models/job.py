"""Request and response models for jobs."""
from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator

JOB_EXAMPLE = {
    "id": "J006",
    "title": "Data Analyst",
    "company": "Acme Labs",
    "city": "New Delhi",
    "experience": "0-2 yrs",
    "posted_on": "2026-11-16",
    "url": "https://jobs.example.com/6",
    "min_years": 0,
}


class Job(BaseModel):
    model_config = ConfigDict(frozen=True, json_schema_extra={"example": JOB_EXAMPLE})

    id: str = Field(description="Stable post id.")
    title: str = Field(description="Role title as posted.")
    company: str
    city: str = Field(description="Normalized city, e.g. 'bangalore' becomes 'Bengaluru'.")
    experience: str = Field(description="Experience text as posted.")
    posted_on: date
    url: str = Field(description="Link to the original post.")
    min_years: int | None = Field(None, description="Lowest years of experience the post accepts. Null if unknown.")


class RawJob(BaseModel):
    """One row of data/jobs.json, checked before cleaning."""

    id: str
    title: str = Field(min_length=1)
    company: str = Field(min_length=1)
    city: str = Field(min_length=1)
    experience: str
    posted_on: date
    url: str = ""


class JobQuery(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    city: str | None = Field(None, max_length=64, description="City name. Aliases and case are ignored, so 'bangalore' matches 'Bengaluru'.", examples=["Pune"])
    q: str | None = Field(None, max_length=100, description="Case-insensitive substring of the role title.", examples=["analyst"])
    fresher_only: bool = Field(True, description="Only posts that accept 0 or 1 years of experience.")
    limit: int | None = Field(None, ge=1, le=500, description="Page size. Omit to return every match.")
    offset: int = Field(0, ge=0, description="Number of matches to skip.")

    @field_validator("city", "q")
    @classmethod
    def blank_is_none(cls, v: str | None) -> str | None:
        return v or None


class CityCount(BaseModel):
    city: str = Field(examples=["Pune"])
    count: int = Field(examples=[24])
