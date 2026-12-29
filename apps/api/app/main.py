from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes.projects import router as projects_router

app = FastAPI(
    title="Saeed AI Studio API",
    version="0.2.0",
    description="Backend foundation and persistent project workspace API.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "saeed-ai-studio-api", "version": "0.2.0"}


@app.get("/api/v1")
def api_root():
    return {
        "name": "Saeed AI Studio",
        "status": "persistent-workspace",
        "capabilities": ["project-crud", "provider-adapter-architecture"],
        "video_generation_enabled": False,
    }
