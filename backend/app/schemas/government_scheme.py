from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class SchemeBase(BaseModel):
    name: str = Field(min_length=2, max_length=250)
    department: str | None = None
    stage: str | None = None
    support_type: str = Field(min_length=2, max_length=200)
    amount: str = Field(min_length=1, max_length=250)
    eligible: str = Field(min_length=2)
    summary: str = Field(min_length=2)
    logo: str | None = None
    official_url: str = Field(min_length=8, max_length=1000)
    focus_areas: str | None = None
    preferences: str | None = None
    benefits: str | None = None
    duration: str | None = None
    success_stories: str | None = None
    partners: str | None = None
    application_process: str | None = None
    documents: str | None = None
    note: str | None = None


class SchemeCreate(SchemeBase):
    pass


class SchemeUpdate(SchemeBase):
    pass


class SchemeResponse(SchemeBase):
    id: int
    user_id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
