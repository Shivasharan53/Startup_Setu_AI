from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class IncubatorProfileCreate(BaseModel):
    incubator_name: str = Field(min_length=2, max_length=200)
    organization_name: str = Field(min_length=2, max_length=200)
    association: Optional[str] = None
    incubator_type: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = None
    image_url: Optional[str] = None
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    google_maps_url: Optional[str] = None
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


class IncubatorProfileUpdate(BaseModel):
    incubator_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    organization_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    association: Optional[str] = None
    incubator_type: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    mission: Optional[str] = None
    vision: Optional[str] = None
    domains: Optional[str] = None
    linkedin_url: Optional[str] = None
    image_url: Optional[str] = None
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    google_maps_url: Optional[str] = None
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
    office_information: Optional[str] = None
    current_address: Optional[str] = None
    pincode: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    google_maps_url: Optional[str] = None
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
    model_config = ConfigDict(from_attributes=True)


class IncubatorPersonCreate(BaseModel):
    group_key: str = Field(pattern="^(leadership|managing_team|board_advisor)$")
    name: str = Field(min_length=1, max_length=200)
    email: Optional[str] = None
    phone: Optional[str] = None
    designation: Optional[str] = None
    role: Optional[str] = None
    gender: Optional[str] = None
    experience: Optional[str] = None
    linkedin: Optional[str] = None
    photo: Optional[str] = None


class IncubatorPersonResponse(IncubatorPersonCreate):
    id: int
    profile_id: int
    model_config = ConfigDict(from_attributes=True)
