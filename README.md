# Saeed AI Studio

An independent, open-source foundation for an AI-powered video production platform.

## Current milestone: Persistent workspace foundation

This repository contains:
- A Next.js App Router frontend with a responsive studio dashboard.
- A FastAPI backend with persistent project CRUD endpoints.
- PostgreSQL persistence through SQLAlchemy and Alembic migrations.
- Redis development service reserved for background render jobs.
- A provider-adapter boundary so video, image, voice and language-model vendors can be swapped without rewriting product workflows.
- Backend tests and GitHub Actions CI checks.

**Honest scope:** the current milestone persists and manages projects. It does not yet generate video. Real generation requires connecting a provider and managing credentials, costs, queueing and output storage. Project endpoints are currently a single-workspace foundation, not a public multi-user service.

## Stack
- Frontend: Next.js 15, React 19, TypeScript
- Backend: Python 3.12, FastAPI, Pydantic
- Database: PostgreSQL, SQLAlchemy 2, Alembic
- Queue/cache: Redis (reserved for background render jobs)
- Media processing: FFmpeg (planned worker)
- Local orchestration: Docker Compose

## Run locally

### Requirements
- Node.js 20.9+
- Python 3.12+
- Docker Engine or Docker Desktop

### 1. Start data services
```bash
docker compose up -d
```

### 2. Configure environment
Copy the root `.env.example` to `.env`. Keep secrets out of Git.

### 3. Start the API
From `apps/api`:
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API health: http://localhost:8000/health
API docs: http://localhost:8000/docs

### 4. Start the web app
From `apps/web`:
```bash
npm install
npm run dev
```

Open http://localhost:3000

## Project API
See [docs/PROJECT_API.md](docs/PROJECT_API.md) for the endpoints and example payload.

## Security rules
- Never commit `.env` files, API keys, provider tokens or database passwords.
- Provider secrets belong on the server only.
- Do not expose provider API keys to browser code.
- Add authentication and project ownership checks before public multi-user access.
- Do not promise unlimited free generation: model inference has real marginal cost.

## Next milestones
1. Add authentication and per-user access control.
2. Add object storage for uploads and generated media.
3. Add a job queue and provider adapter for one video model.
4. Add FFmpeg render workers, progress events and export.
5. Add quotas, usage metering and paid plans after validating demand.
