from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.db.session import Base


class GovernmentScheme(Base):
    __tablename__ = "government_schemes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(250), nullable=False)
    department = Column(String(250), nullable=True)
    stage = Column(String(200), nullable=True)
    support_type = Column(String(200), nullable=False)
    amount = Column(String(250), nullable=False)
    eligible = Column(Text, nullable=False)
    summary = Column(Text, nullable=False)
    logo = Column(Text, nullable=False)
    official_url = Column(String(1000), nullable=False)
    focus_areas = Column(Text, nullable=True)
    preferences = Column(Text, nullable=True)
    benefits = Column(Text, nullable=True)
    duration = Column(Text, nullable=True)
    success_stories = Column(Text, nullable=True)
    partners = Column(Text, nullable=True)
    application_process = Column(Text, nullable=True)
    documents = Column(Text, nullable=True)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
