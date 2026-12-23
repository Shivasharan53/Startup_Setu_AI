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
    mission = Column(Text)
    vision = Column(Text)
    domains = Column(Text)
    linkedin_url = Column(String(255))
    image_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
