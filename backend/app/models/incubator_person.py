from sqlalchemy import Column, ForeignKey, Integer, String, Text
from app.db.session import Base


class IncubatorPerson(Base):
    __tablename__ = "incubator_people"

    id = Column(Integer, primary_key=True, index=True)
    profile_id = Column(Integer, ForeignKey("incubator_profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    group_key = Column(String(40), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=False)
    designation = Column(String(200), nullable=False)
    role = Column(String(100), nullable=False)
    gender = Column(String(30), nullable=True)
    experience = Column(Text, nullable=False)
    linkedin = Column(String(500), nullable=False)
    photo = Column(Text, nullable=False)
