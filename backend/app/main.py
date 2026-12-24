from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.auth import router as auth_router
from app.api.incubator import router as incubator_router\nfrom app.models.password_reset import PasswordResetOTP\nfrom app.db.session import engine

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
