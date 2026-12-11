from pydantic import BaseModel, Field


class Health(BaseModel):
    status: str = Field(examples=["ok"])
    version: str = Field(examples=["1.0.0"])
    environment: str = Field(examples=["production"])
    jobs_loaded: int = Field(description="Unique posts after cleaning.", examples=[300])
    data_version: str = Field(description="Hash of data/jobs.json. Changes when the data changes.", examples=["3f9a1c0b7d2e4a51"])
