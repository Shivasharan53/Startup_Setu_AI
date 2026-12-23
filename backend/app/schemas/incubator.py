from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class IncubatorProfileCreate(BaseModel):
    incubator_name: str = Field(min_length=2, max_length=200)
    organization_name: str = Field(min_length=2, max_length=200)
    association: Optional[str] = Field(default=None, max_length=200)
    incubator_type: Optional[str] = Field(default=None, max_length=50)
    website: Optional[str] = Field(default=None, max_length=255)
    address: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = Field(default=None, max_length=255)


class IncubatorProfileUpdate(BaseModel):
    incubator_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    organization_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    association: Optional[str] = Field(default=None, max_length=200)
    incubator_type: Optional[str] = Field(default=None, max_length=50)
    website: Optional[str] = Field(default=None, max_length=255)
    address: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = Field(default=None, max_length=255)


class IncubatorProfileResponse(BaseModel):
    id: int
    user_id: int
    incubator_name: str
    organization_name: str
    association: Optional[str] = None
    incubator_type: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = None
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
