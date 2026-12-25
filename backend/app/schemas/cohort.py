from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class CohortCreate(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    duration: str = Field(min_length=1, max_length=100)
    vision: str = Field(min_length=1)
    mission: str = Field(min_length=1)


class CohortUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    duration: str | None = Field(default=None, min_length=1, max_length=100)
    vision: str | None = None
    mission: str | None = None


class CohortResponse(BaseModel):
    id: int
    user_id: int
    name: str
    duration: str
    vision: str
    mission: str
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
