from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.db.session import Base


class IncubatorProfile(Base):
    __tablename__ = "incubator_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    incubator_name = Column(String(200), nullable=False)
    organization_name = Column(String(200), nullable=False)
    association = Column(Text)
    incubator_type = Column(String(50))
    website = Column(String(255))
    address = Column(Text)
    mission = Column(Text)
    vision = Column(Text)
    domains = Column(Text)
    linkedin_url = Column(String(255))
    image_url = Column(String(500))
    office_information = Column(Text)
    current_address = Column(Text)
    pincode = Column(String(30))
    country = Column(String(100))
    city = Column(String(100))
    state = Column(String(100))
    google_maps_url = Column(Text)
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
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class IncubatorPerson(Base):
    __tablename__ = "incubator_people"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("incubator_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    group_key = Column(String(40), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    email = Column(String(255))
    phone = Column(String(50))
    designation = Column(String(200))
    role = Column(String(200))
    gender = Column(String(40))
    experience = Column(Text)
    linkedin = Column(String(255))
    photo = Column(Text)
