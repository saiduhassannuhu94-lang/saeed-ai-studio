# Saeed AI Studio

An independent, open-source foundation for an AI-powered video production platform.

## Current milestone: Foundation MVP

This repository contains:
- A Next.js App Router frontend with a responsive studio dashboard.
- A FastAPI backend with health and project endpoints.
- PostgreSQL and Redis development services via Docker Compose.
- A provider-adapter boundary so video, image, voice and language-model vendors can be swapped without rewriting product workflows.
- Environment examples and architecture notes.

**Honest scope:** the current MVP is a working product shell and project-management foundation. It does not yet generate video. Real generation requires connecting a provider and managing its credentials, costs, queueing and output storage.

## Stack
- Frontend: Next.js 15, React 19, TypeScript
- Backend: Python 3.12, FastAPI, Pydantic
- Data: PostgreSQL
- Queue/cache: Redis (reserved for background render jobs)
- Media processing: FFmpeg (planned worker)
- Local orchestration: Docker Compose

## Run locally

### Requirements
- Node.js 20.9+
- Python 3.12+
- Docker Desktop / Docker Engine (optional for local database services)

### 1. Start data services
```bash
docker compose up -d
```

### 2. Start the API
In one terminal:
```bash
cd apps/api
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API health: http://localhost:8000/health

### 3. Start the web app
In a second terminal:
```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000

## Repository layout
```text
apps/
  web/       Next.js application
  api/       FastAPI service
infra/       Docker Compose and local infrastructure
docs/        Architecture and delivery plan
```

## Security rules
- Never commit `.env` files, API keys, provider tokens or database passwords.
- Provider secrets belong on the server only.
- Do not expose provider API keys to browser code.
- User projects and media must be authorization-scoped before public launch.

## Next milestones
1. Add database migrations and persistent project CRUD.
2. Add authentication and per-user access control.
3. Add object storage for uploads and generated media.
4. Add a job queue and provider adapter for one video model.
5. Add FFmpeg render workers, progress events and export.
6. Add quotas, usage metering and paid plans after validating demand.
