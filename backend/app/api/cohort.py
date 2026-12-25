from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.cohort import Cohort
from app.models.user import User
from app.schemas.cohort import CohortCreate, CohortUpdate, CohortResponse

router = APIRouter(prefix="/cohorts", tags=["Cohorts"])


@router.get("", response_model=list[CohortResponse])
def list_cohorts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Cohort)
        .filter(Cohort.user_id == current_user.id)
        .order_by(Cohort.created_at.desc(), Cohort.id.desc())
        .all()
    )


@router.post("", response_model=CohortResponse, status_code=status.HTTP_201_CREATED)
def create_cohort(
    data: CohortCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cohort = Cohort(user_id=current_user.id, **data.model_dump())
    db.add(cohort)
    db.commit()
    db.refresh(cohort)
    return cohort


@router.get("/{cohort_id}", response_model=CohortResponse)
def get_cohort(
    cohort_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cohort = (
        db.query(Cohort)
        .filter(Cohort.id == cohort_id, Cohort.user_id == current_user.id)
        .first()
    )
    if not cohort:
        raise HTTPException(status_code=404, detail="Cohort not found.")
    return cohort


@router.put("/{cohort_id}", response_model=CohortResponse)
def update_cohort(
    cohort_id: int,
    data: CohortUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cohort = (
        db.query(Cohort)
        .filter(Cohort.id == cohort_id, Cohort.user_id == current_user.id)
        .first()
    )
    if not cohort:
        raise HTTPException(status_code=404, detail="Cohort not found.")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(cohort, field, value)
    db.commit()
    db.refresh(cohort)
    return cohort
