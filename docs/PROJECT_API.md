# Project API

The first persistent workspace slice uses PostgreSQL and SQLAlchemy.

## Endpoints

- `GET /api/v1/projects` — list projects, newest activity first.
- `POST /api/v1/projects` — create a project.
- `GET /api/v1/projects/{id}` — read one project.
- `PATCH /api/v1/projects/{id}` — update title, description, type or status.
- `DELETE /api/v1/projects/{id}` — delete a project.

## Create payload

```json
{
  "title": "Brand launch campaign",
  "description": "A short product campaign",
  "project_type": "advertisement"
}
```

## Local setup

From `apps/api`:

```bash
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
pytest -q
```

The current project endpoints are a single-workspace development foundation. They are not safe for multi-user public access until authentication, ownership checks, rate limits and audit logging are implemented.
