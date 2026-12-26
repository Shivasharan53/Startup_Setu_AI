from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.incubator_profile import IncubatorProfile, IncubatorPerson
from app.models.user import User
from app.schemas.incubator import (
    IncubatorProfileCreate, IncubatorProfileUpdate, IncubatorProfileResponse,
    IncubatorPersonCreate, IncubatorPersonResponse,
)

router = APIRouter(prefix="/incubator/profile", tags=["Incubator Profile"])
BACKEND_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_DIR / "uploads" / "incubators"
MAX_IMAGE_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


def owned_profile(db: Session, user: User):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.user_id == user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found. Create your profile first.")
    return profile


@router.post("", response_model=IncubatorProfileResponse, status_code=status.HTTP_201_CREATED)
def create_incubator_profile(data: IncubatorProfileCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if db.query(IncubatorProfile).filter(IncubatorProfile.user_id == current_user.id).first():
        raise HTTPException(status_code=409, detail="Incubator profile already exists. Use PUT to update it.")
    profile = IncubatorProfile(user_id=current_user.id, **data.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("", response_model=IncubatorProfileResponse)
def get_incubator_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return owned_profile(db, current_user)


@router.put("", response_model=IncubatorProfileResponse)
def update_incubator_profile(data: IncubatorProfileUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = owned_profile(db, current_user)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/directory", response_model=list[IncubatorProfileResponse])
def list_incubator_directory(db: Session = Depends(get_db)):
    return db.query(IncubatorProfile).order_by(IncubatorProfile.created_at.desc()).all()


@router.get("/directory/{profile_id}", response_model=IncubatorProfileResponse)
def get_directory_profile(profile_id: int, db: Session = Depends(get_db)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found.")
    return profile


@router.get("/people", response_model=list[IncubatorPersonResponse])
def list_my_people(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = owned_profile(db, current_user)
    return db.query(IncubatorPerson).filter(IncubatorPerson.profile_id == profile.id).order_by(IncubatorPerson.id).all()


@router.post("/people", response_model=IncubatorPersonResponse, status_code=status.HTTP_201_CREATED)
def add_person(data: IncubatorPersonCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = owned_profile(db, current_user)
    person = IncubatorPerson(profile_id=profile.id, user_id=current_user.id, **data.model_dump())
    db.add(person)
    db.commit()
    db.refresh(person)
    return person


@router.delete("/people/{person_id}")
def delete_person(person_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = owned_profile(db, current_user)
    person = db.query(IncubatorPerson).filter(IncubatorPerson.id == person_id, IncubatorPerson.profile_id == profile.id).first()
    if not person:
        raise HTTPException(status_code=404, detail="Team member not found.")
    db.delete(person)
    db.commit()
    return {"message": "Team member removed successfully."}


@router.get("/directory/{profile_id}/people", response_model=list[IncubatorPersonResponse])
def list_directory_people(profile_id: int, db: Session = Depends(get_db)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found.")
    return db.query(IncubatorPerson).filter(IncubatorPerson.profile_id == profile_id).order_by(IncubatorPerson.id).all()


@router.post("/image", response_model=IncubatorProfileResponse)
async def upload_incubator_image(image: UploadFile = File(..., description="JPEG, PNG, or WebP image (max 5 MB)"), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = owned_profile(db, current_user)
    extension = ALLOWED_IMAGE_TYPES.get(image.content_type or "")
    if not extension:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG and WebP images are allowed.")
    image_bytes = await image.read(MAX_IMAGE_SIZE + 1)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    (UPLOAD_DIR / filename).write_bytes(image_bytes)
    old_image_url = profile.image_url
    profile.image_url = f"/uploads/incubators/{filename}"
    db.commit()
    db.refresh(profile)
    if old_image_url and old_image_url.startswith("/uploads/incubators/"):
        old_file = BACKEND_DIR / old_image_url.lstrip("/")
        if old_file.is_file():
            old_file.unlink()
    return profile
