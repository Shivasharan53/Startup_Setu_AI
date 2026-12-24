from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class IncubatorProfileCreate(BaseModel):
    incubator_name: str = Field(min_length=2, max_length=200)
    organization_name: str = Field(min_length=2, max_length=200)
    association: Optional[str] = Field(default=None, max_length=200)
    incubator_type: Optional[str] = Field(default=None, max_length=50)
    website: Optional[str] = Field(default=None, max_length=255)
    address: Optional[str] = None
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = Field(default=None, max_length=12)
    country: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=120)
    state: Optional[str] = Field(default=None, max_length=120)
    google_maps_url: Optional[str] = Field(default=None, max_length=500)
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = Field(default=None, max_length=255)
    instagram_url: Optional[str] = Field(default=None, max_length=255)
    facebook_url: Optional[str] = Field(default=None, max_length=255)
    youtube_url: Optional[str] = Field(default=None, max_length=255)
    twitter_url: Optional[str] = Field(default=None, max_length=255)
    contact_person: Optional[str] = Field(default=None, max_length=200)
    contact_email: Optional[str] = Field(default=None, max_length=255)
    contact_phone: Optional[str] = Field(default=None, max_length=50)
    support_email: Optional[str] = Field(default=None, max_length=255)
    support_phone: Optional[str] = Field(default=None, max_length=50)
    support_details: Optional[str] = None


class IncubatorProfileUpdate(BaseModel):
    incubator_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    organization_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    association: Optional[str] = Field(default=None, max_length=200)
    incubator_type: Optional[str] = Field(default=None, max_length=50)
    website: Optional[str] = Field(default=None, max_length=255)
    address: Optional[str] = None
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = Field(default=None, max_length=12)
    country: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=120)
    state: Optional[str] = Field(default=None, max_length=120)
    google_maps_url: Optional[str] = Field(default=None, max_length=500)
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = Field(default=None, max_length=255)
    instagram_url: Optional[str] = Field(default=None, max_length=255)
    facebook_url: Optional[str] = Field(default=None, max_length=255)
    youtube_url: Optional[str] = Field(default=None, max_length=255)
    twitter_url: Optional[str] = Field(default=None, max_length=255)
    contact_person: Optional[str] = Field(default=None, max_length=200)
    contact_email: Optional[str] = Field(default=None, max_length=255)
    contact_phone: Optional[str] = Field(default=None, max_length=50)
    support_email: Optional[str] = Field(default=None, max_length=255)
    support_phone: Optional[str] = Field(default=None, max_length=50)
    support_details: Optional[str] = None


class IncubatorProfileResponse(BaseModel):
    id: int
    user_id: int
    incubator_name: str
    organization_name: str
    association: Optional[str] = None
    incubator_type: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = Field(default=None, max_length=12)
    country: Optional[str] = Field(default=None, max_length=100)
    city: Optional[str] = Field(default=None, max_length=120)
    state: Optional[str] = Field(default=None, max_length=120)
    google_maps_url: Optional[str] = Field(default=None, max_length=500)
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = None
    instagram_url: Optional[str] = None
    facebook_url: Optional[str] = None
    youtube_url: Optional[str] = None
    twitter_url: Optional[str] = None
    contact_person: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    support_email: Optional[str] = None
    support_phone: Optional[str] = None
    support_details: Optional[str] = None
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
