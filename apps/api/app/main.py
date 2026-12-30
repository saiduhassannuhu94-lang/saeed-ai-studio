from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes.auth import router as auth_router
from app.routes.projects import router as projects_router

app = FastAPI(
    title="Saeed AI Studio API",
    version="0.3.0",
    description="Secure account and project workspace API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(auth_router)
app.include_router(projects_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "saeed-ai-studio-api", "version": "0.3.0"}


@app.get("/api/v1")
def api_root():
    return {
        "name": "Saeed AI Studio",
        "status": "secure-workspace-foundation",
        "capabilities": ["registration", "login", "server-sessions", "user-owned-projects"],
        "video_generation_enabled": False,
    }
