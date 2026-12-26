from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text

from app.api.auth import router as auth_router
from app.api.incubator import router as incubator_router
from app.api.cohort import router as cohort_router
from app.db.session import Base, engine
from app.models import Cohort, IncubatorProfile, IncubatorPerson


app = FastAPI(
    title="Startup_SetuAI API",
    description="Backend API for the Startup_SetuAI Incubator Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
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


def ensure_profile_columns():
    # Add only missing columns. Existing profile rows and values are not changed.
    additions = {
        "office_information": "TEXT", "current_address": "TEXT", "pincode": "VARCHAR(30)",
        "country": "VARCHAR(100)", "city": "VARCHAR(100)", "state": "VARCHAR(100)",
        "google_maps_url": "TEXT", "instagram_url": "VARCHAR(255)",
        "facebook_url": "VARCHAR(255)", "youtube_url": "VARCHAR(255)",
        "twitter_url": "VARCHAR(255)", "contact_person": "VARCHAR(200)",
        "contact_email": "VARCHAR(255)", "contact_phone": "VARCHAR(50)",
        "support_email": "VARCHAR(255)", "support_phone": "VARCHAR(50)",
        "support_details": "TEXT",
    }
    inspector = inspect(engine)
    if "incubator_profiles" not in inspector.get_table_names():
        return
    existing = {column["name"] for column in inspector.get_columns("incubator_profiles")}
    with engine.begin() as connection:
        for name, sql_type in additions.items():
            if name not in existing:
                connection.execute(text(f'ALTER TABLE incubator_profiles ADD COLUMN "{name}" {sql_type}'))


@app.on_event("startup")
def ensure_database_tables():
    # Creates the new people table and any missing tables without deleting existing data.
    Base.metadata.create_all(bind=engine)
    ensure_profile_columns()


@app.get("/")
def home():
    return {"message": "Welcome to Startup_SetuAI API", "status": "Running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "Startup_SetuAI"}
