from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class IncubatorPersonCreate(BaseModel):
    group_key: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=2, max_length=200)
    email: str = Field(min_length=3, max_length=255)
    phone: str = Field(min_length=5, max_length=50)
    designation: str = Field(min_length=2, max_length=200)
    role: str = Field(min_length=2, max_length=100)
    gender: str | None = Field(default=None, max_length=30)
    experience: str = Field(min_length=5)
    linkedin: str = Field(min_length=8, max_length=500)
    photo: str = Field(min_length=20)


class IncubatorPersonResponse(IncubatorPersonCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)
