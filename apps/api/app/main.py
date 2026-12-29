from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
app = FastAPI(
    title="Saeed AI Studio API",
    version="0.1.0",
    description="Backend foundation for Saeed AI Studio.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "saeed-ai-studio-api", "version": "0.1.0"}


@app.get("/api/v1")
def api_root():
    return {
        "name": "Saeed AI Studio",
        "status": "foundation",
        "capabilities": ["projects-foundation", "provider-adapter-architecture"],
        "video_generation_enabled": False,
    }
}
