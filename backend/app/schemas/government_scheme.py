from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class SchemeBase(BaseModel):
    name: str = Field(min_length=2, max_length=250)
    department: str = Field(min_length=2, max_length=250)
    stage: str = Field(min_length=2, max_length=200)
    support_type: str = Field(min_length=2, max_length=200)
    amount: str = Field(min_length=1, max_length=250)
    eligible: str = Field(min_length=2)
    summary: str = Field(min_length=2)
    logo: str = Field(min_length=1)

    @field_validator('logo')
    @classmethod
    def logo_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError('Scheme logo is required. Upload a logo image.')
        return value
    official_url: str = Field(min_length=8, max_length=1000)
    focus_areas: str = Field(min_length=2)
    preferences: str = Field(min_length=2)
    benefits: str = Field(min_length=2)
    duration: str = Field(min_length=2)
    success_stories: str = Field(min_length=2)
    partners: str = Field(min_length=2)
    application_process: str = Field(min_length=2)
    documents: str = Field(min_length=2)
    note: str = Field(min_length=1)


class SchemeCreate(SchemeBase):
    pass


class SchemeUpdate(SchemeBase):
    pass


class SchemeResponse(SchemeBase):
    id: int
    user_id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
