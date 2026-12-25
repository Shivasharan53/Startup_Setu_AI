from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.db.session import Base


class Cohort(Base):
    __tablename__ = "cohorts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    duration = Column(String(100), nullable=False)
    vision = Column(Text, nullable=False)
    mission = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
