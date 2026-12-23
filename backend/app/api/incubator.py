from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.incubator_profile import IncubatorProfile
from app.models.user import User
from app.schemas.incubator import (
    IncubatorProfileCreate,
    IncubatorProfileUpdate,
    IncubatorProfileResponse,
)

router = APIRouter(prefix="/incubator/profile", tags=["Incubator Profile"])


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

    profile = IncubatorProfile(
        user_id=current_user.id,
        **data.model_dump(),
    )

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

    updates = data.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile
