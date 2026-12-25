from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.incubator_profile import IncubatorProfile
from app.models.incubator_person import IncubatorPerson
from app.schemas.incubator_person import IncubatorPersonCreate, IncubatorPersonResponse
from app.models.user import User
from app.schemas.incubator import (
    IncubatorProfileCreate,
    IncubatorProfileUpdate,
    IncubatorProfileResponse,
)

router = APIRouter(prefix="/incubator/profile", tags=["Incubator Profile"])

BACKEND_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_DIR / "uploads" / "incubators"
MAX_IMAGE_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


@router.get("/directory", response_model=list[IncubatorProfileResponse])
def list_public_incubator_profiles(db: Session = Depends(get_db)):
    """Public read-only directory of saved incubator profiles."""
    return db.query(IncubatorProfile).order_by(IncubatorProfile.incubator_name.asc()).all()


@router.get("/directory/{profile_id}", response_model=IncubatorProfileResponse)
def get_public_incubator_profile(profile_id: int, db: Session = Depends(get_db)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found.")
    return profile


@router.get("/directory/{profile_id}/people", response_model=list[IncubatorPersonResponse])
def list_public_incubator_people(profile_id: int, db: Session = Depends(get_db)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found.")
    return db.query(IncubatorPerson).filter(IncubatorPerson.profile_id == profile.id).order_by(IncubatorPerson.id.asc()).all()


@router.post(
    "",
    response_model=IncubatorProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_incubator_profile(
    data: IncubatorProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_profile = (
        db.query(IncubatorProfile)
        .filter(IncubatorProfile.user_id == current_user.id)
        .first()
    )
    if existing_profile:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Incubator profile already exists. Use PUT to update it.",
        )

    profile = IncubatorProfile(user_id=current_user.id, **data.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("", response_model=IncubatorProfileResponse)
def get_incubator_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = (
        db.query(IncubatorProfile)
        .filter(IncubatorProfile.user_id == current_user.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incubator profile not found. Create your profile first.",
        )
    return profile


@router.put("", response_model=IncubatorProfileResponse)
def update_incubator_profile(
    data: IncubatorProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = (
        db.query(IncubatorProfile)
        .filter(IncubatorProfile.user_id == current_user.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incubator profile not found. Create your profile first.",
        )

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_incubator_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = (
        db.query(IncubatorProfile)
        .filter(IncubatorProfile.user_id == current_user.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incubator profile not found.",
        )
    db.delete(profile)
    db.commit()
    return None


@router.post("/image", response_model=IncubatorProfileResponse)
async def upload_incubator_image(
    image: UploadFile = File(..., description="JPEG, PNG, or WebP image (max 5 MB)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = (
        db.query(IncubatorProfile)
        .filter(IncubatorProfile.user_id == current_user.id)
        .first()
    )
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Create your incubator profile before uploading an image.",
        )

    extension = ALLOWED_IMAGE_TYPES.get(image.content_type or "")
    if not extension:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only JPEG, PNG, and WebP images are allowed.",
        )

    image_bytes = await image.read(MAX_IMAGE_SIZE + 1)
    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename
    destination.write_bytes(image_bytes)

    old_image_url = profile.image_url
    profile.image_url = f"/uploads/incubators/{filename}"
    db.commit()
    db.refresh(profile)

    if old_image_url and old_image_url.startswith("/uploads/incubators/"):
        old_file = BACKEND_DIR / old_image_url.lstrip("/")
        if old_file.is_file():
            old_file.unlink()

    return profile


@router.get("/people", response_model=list[IncubatorPersonResponse])
def list_incubator_people(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Create your incubator profile first.")
    return db.query(IncubatorPerson).filter(IncubatorPerson.profile_id == profile.id).order_by(IncubatorPerson.id.asc()).all()


@router.post("/people", response_model=IncubatorPersonResponse, status_code=status.HTTP_201_CREATED)
def add_incubator_person(data: IncubatorPersonCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Create your incubator profile first.")
    if data.group_key not in {"leadership", "managing_team", "board_advisor"}:
        raise HTTPException(status_code=422, detail="Invalid team category.")
    if len(data.photo) > 7_000_000:
        raise HTTPException(status_code=413, detail="Photo is too large. Use an image under 5 MB.")
    person = IncubatorPerson(profile_id=profile.id, **data.model_dump())
    db.add(person)
    db.commit()
    db.refresh(person)
    return person


@router.delete("/people/{person_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_incubator_person(person_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(IncubatorProfile).filter(IncubatorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Incubator profile not found.")
    person = db.query(IncubatorPerson).filter(IncubatorPerson.id == person_id, IncubatorPerson.profile_id == profile.id).first()
    if not person:
        raise HTTPException(status_code=404, detail="Team member not found.")
    db.delete(person)
    db.commit()
    return None
