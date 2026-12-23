
from fastapi import FastAPI
from app.api.auth import router as auth_router

app = FastAPI(
    title="Startup_SetuAI API",
    description="Backend API for the Startup_SetuAI Incubator Platform",
    version="1.0.0"
)

# Register API routers
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to Startup_SetuAI API",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Startup_SetuAI"
    }
