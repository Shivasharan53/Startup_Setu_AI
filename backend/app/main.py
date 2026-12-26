from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text

from app.api.auth import router as auth_router
from app.api.incubator import router as incubator_router
from app.api.cohort import router as cohort_router
from app.api.government_scheme import router as scheme_router
from app.models.cohort import Cohort
from app.models.government_scheme import GovernmentScheme
from app.models.password_reset import PasswordResetOTP
from app.models.incubator_profile import IncubatorProfile
from app.models.incubator_person import IncubatorPerson
from app.db.session import engine

app = FastAPI(
    title="Startup_SetuAI API",
    description="Backend API for the Startup_SetuAI Incubator Platform",
    version="1.0.0",
)

# Allow the local Vite development server to call the FastAPI backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BACKEND_DIR = Path(__file__).resolve().parents[1]
UPLOADS_DIR = BACKEND_DIR / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

app.include_router(auth_router)
app.include_router(incubator_router)
app.include_router(cohort_router)
app.include_router(scheme_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Startup_SetuAI API",
        "status": "Running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Startup_SetuAI",
    }


@app.on_event("startup")
def create_password_reset_table():
    PasswordResetOTP.__table__.create(bind=engine, checkfirst=True)
    IncubatorProfile.__table__.create(bind=engine, checkfirst=True)
    IncubatorPerson.__table__.create(bind=engine, checkfirst=True)
    Cohort.__table__.create(bind=engine, checkfirst=True)
    GovernmentScheme.__table__.create(bind=engine, checkfirst=True)

    columns = {column["name"] for column in inspect(engine).get_columns("incubator_profiles")}
    additions = {
        "contact_person": "VARCHAR(200)",
        "contact_email": "VARCHAR(255)",
        "contact_phone": "VARCHAR(50)",
        "support_email": "VARCHAR(255)",
        "support_phone": "VARCHAR(50)",
        "support_details": "TEXT",
        "instagram_url": "VARCHAR(255)",
        "facebook_url": "VARCHAR(255)",
        "youtube_url": "VARCHAR(255)",
        "twitter_url": "VARCHAR(255)",
        "office_information": "TEXT",
        "current_address": "TEXT",
        "pincode": "VARCHAR(12)",
        "country": "VARCHAR(100)",
        "city": "VARCHAR(120)",
        "state": "VARCHAR(120)",
        "google_maps_url": "VARCHAR(500)",
    }
    with engine.begin() as connection:
        for name, sql_type in additions.items():
            if name not in columns:
                connection.execute(text(f"ALTER TABLE incubator_profiles ADD COLUMN {name} {sql_type}"))
    person_columns = {column["name"] for column in inspect(engine).get_columns("incubator_people")}
    if "gender" not in person_columns:
        with engine.begin() as connection:
            connection.execute(text("ALTER TABLE incubator_people ADD COLUMN gender VARCHAR(30)"))
