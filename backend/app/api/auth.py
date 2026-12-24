import hashlib\nimport hmac\nimport logging\nimport os\nimport secrets\nimport smtplib\nfrom datetime import datetime, timedelta, timezone\nfrom email.message import EmailMessage\n\nfrom fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User\nfrom app.models.password_reset import PasswordResetOTP\nfrom app.core.config import SECRET_KEY
from app.schemas.auth import RegisterRequest, LoginRequest, UserResponse, TokenResponse
from app.core.security import hash_password, verify_password, create_access_token
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AccountUpdateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)

    @field_validator("new_password")
    @classmethod
    def check_password_strength(cls, value: str) -> str:
        if not any(char.islower() for char in value):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not any(char.isupper() for char in value):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain at least one number.")
        return value


@router.post("/register", response_model=UserResponse, status_code=201)
def register_user(data: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(
        or_(User.email == data.email, User.phone == data.phone)
    ).first()
    if existing_user:
        raise HTTPException(status_code=409, detail="Email address or phone number already registered")

    user = User(
        full_name=data.full_name,
        email=data.email,
        phone=data.phone,
        password_hash=hash_password(data.password),
        role="incubator"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login_user(data: LoginRequest, db: Session = Depends(get_db)):
    identifier = data.identifier.strip()
    user = db.query(User).filter(
        or_(User.email == identifier, User.phone == identifier)
    ).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_my_profile(
    data: AccountUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == data.email,
        User.id != current_user.id
    ).first()
    if existing_user:
        raise HTTPException(status_code=409, detail="That email address is already in use.")

    current_user.full_name = data.full_name.strip()
    current_user.email = data.email
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/change-password")
def change_my_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(data.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    if verify_password(data.new_password, current_user.password_hash):
        raise HTTPException(
            status_code=400,
            detail="Choose a password different from your current password."
        )

    current_user.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password changed successfully."}


class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str = Field(pattern=r"^[0-9]{6}$")
    new_password: str = Field(min_length=8)

    @field_validator("new_password")
    @classmethod
    def validate_reset_password(cls, value: str) -> str:
        if not any(c.islower() for c in value) or not any(c.isupper() for c in value) or not any(c.isdigit() for c in value):
            raise ValueError("Password must contain uppercase, lowercase and number characters.")
        return value

def _otp_digest(user_id: int, otp: str) -> str:
    return hmac.new(SECRET_KEY.encode(), f"{user_id}:{otp}".encode(), hashlib.sha256).hexdigest()

def _send_reset_email(recipient: str, otp: str) -> None:
    host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    port = int(os.getenv("SMTP_PORT", "465"))
    username = os.getenv("SMTP_USERNAME")
    password = os.getenv("SMTP_PASSWORD")
    sender = os.getenv("SMTP_FROM_EMAIL") or username
    if not username or not password or not sender:
        raise RuntimeError("Email service is not configured. Set SMTP_USERNAME, SMTP_PASSWORD and SMTP_FROM_EMAIL in backend/.env.")
    message = EmailMessage()
    message["Subject"] = "Startup SetuAI password reset code"
    message["From"] = sender
    message["To"] = recipient
    message.set_content(f"Your Startup SetuAI password reset code is {otp}. It expires in 5 minutes. If you did not request this, ignore this email.")
    if port == 465:
        with smtplib.SMTP_SSL(host, port, timeout=15) as server:
            server.login(username, password)
            server.send_message(message)
    else:
        with smtplib.SMTP(host, port, timeout=15) as server:
            server.starttls()
            server.login(username, password)
            server.send_message(message)

@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    generic = {"message": "If this email is registered, a verification code has been sent."}
    user = db.query(User).filter(User.email == str(data.email).lower()).first()
    if not user or not user.is_active:
        return generic

    now = datetime.now(timezone.utc)
    latest = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.used_at.is_(None)
    ).order_by(PasswordResetOTP.created_at.desc()).first()
    if latest and latest.created_at:
        created = latest.created_at
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        if now - created < timedelta(seconds=60):
            return generic

    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.used_at.is_(None)
    ).delete(synchronize_session=False)
    otp = f"{secrets.randbelow(1000000):06d}"
    record = PasswordResetOTP(user_id=user.id, otp_hash=_otp_digest(user.id, otp), expires_at=now + timedelta(minutes=5))
    db.add(record)
    db.commit()
    try:
        _send_reset_email(user.email, otp)
    except Exception:
        db.delete(record)
        db.commit()
        logging.exception("Password reset email could not be sent")
        raise HTTPException(status_code=503, detail="Email delivery is not configured or is temporarily unavailable. Please contact the administrator.")
    return generic

@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == str(data.email).lower()).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code.")
    record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.used_at.is_(None)
    ).order_by(PasswordResetOTP.created_at.desc()).first()
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired verification code.")
    now = datetime.now(timezone.utc)
    expires = record.expires_at
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if now >= expires or record.attempts >= 5:
        raise HTTPException(status_code=400, detail="Verification code expired. Please request a new one.")
    record.attempts += 1
    if not hmac.compare_digest(record.otp_hash, _otp_digest(user.id, data.otp)):
        db.commit()
        raise HTTPException(status_code=400, detail="Incorrect verification code.")
    if verify_password(data.new_password, user.password_hash):
        db.rollback()
        raise HTTPException(status_code=400, detail="Choose a password different from your current password.")
    user.password_hash = hash_password(data.new_password)
    record.used_at = now
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.id != record.id
    ).delete(synchronize_session=False)
    db.commit()
    return {"message": "Password reset successfully."}
