from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.db.session import Base


class IncubatorProfile(Base):
    __tablename__ = "incubator_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    incubator_name = Column(String(200), nullable=False)
    organization_name = Column(String(200), nullable=False)
    association = Column(String(200))
    incubator_type = Column(String(50))
    website = Column(String(255))
    address = Column(Text)
    office_information = Column(Text)
    current_address = Column(Text)
    pincode = Column(String(12))
    country = Column(String(100))
    city = Column(String(120))
    state = Column(String(120))
    google_maps_url = Column(String(500))
    mission = Column(Text)
    vision = Column(Text)
    domains = Column(Text)
    linkedin_url = Column(String(255))
    instagram_url = Column(String(255))
    facebook_url = Column(String(255))
    youtube_url = Column(String(255))
    twitter_url = Column(String(255))
    contact_person = Column(String(200))
    contact_email = Column(String(255))
    contact_phone = Column(String(50))
    support_email = Column(String(255))
    support_phone = Column(String(50))
    support_details = Column(Text)
    image_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
