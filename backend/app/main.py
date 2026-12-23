from fastapi import FastAPI

from app.api.auth import router as auth_router
from app.api.incubator import router as incubator_router

app = FastAPI(
    title="Startup_SetuAI API",
    description="Backend API for the Startup_SetuAI Incubator Platform",
    version="1.0.0",
)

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
