from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.government_scheme import GovernmentScheme
from app.models.user import User
from app.schemas.government_scheme import SchemeCreate, SchemeUpdate, SchemeResponse

router = APIRouter(prefix="/schemes", tags=["Government Schemes"])


@router.get("", response_model=list[SchemeResponse])
def list_schemes(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(GovernmentScheme)
        .filter(GovernmentScheme.user_id == current_user.id)
        .order_by(GovernmentScheme.created_at.desc(), GovernmentScheme.id.desc())
        .all()
    )


@router.post("", response_model=SchemeResponse, status_code=status.HTTP_201_CREATED)
def create_scheme(data: SchemeCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    scheme = GovernmentScheme(user_id=current_user.id, **data.model_dump())
    db.add(scheme)
    db.commit()
    db.refresh(scheme)
    return scheme


@router.put("/{scheme_id}", response_model=SchemeResponse)
def update_scheme(scheme_id: int, data: SchemeUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    scheme = db.query(GovernmentScheme).filter(
        GovernmentScheme.id == scheme_id,
        GovernmentScheme.user_id == current_user.id,
    ).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found.")
    for field, value in data.model_dump().items():
        setattr(scheme, field, value)
    db.commit()
    db.refresh(scheme)
    return scheme


@router.delete("/{scheme_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scheme(scheme_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    scheme = db.query(GovernmentScheme).filter(
        GovernmentScheme.id == scheme_id,
        GovernmentScheme.user_id == current_user.id,
    ).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found.")
    db.delete(scheme)
    db.commit()
