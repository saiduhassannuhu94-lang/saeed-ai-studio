from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app import models  # noqa: F401
from app.main import app


@pytest.fixture()
def client() -> Generator[TestClient, None, None]:
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db() -> Generator[Session, None, None]:
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def test_health_endpoint_returns_service_status(client: TestClient):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_api_root_is_honest_about_generation_status(client: TestClient):
    response = client.get("/api/v1")

    assert response.status_code == 200
    assert response.json()["video_generation_enabled"] is False


def test_project_crud_lifecycle(client: TestClient):
    created = client.post(
        "/api/v1/projects",
        json={
            "title": "Brand launch campaign",
            "description": "First persistent project",
            "project_type": "advertisement",
        },
    )
    assert created.status_code == 201
    project = created.json()
    project_id = project["id"]
    assert project["title"] == "Brand launch campaign"

    listed = client.get("/api/v1/projects")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    fetched = client.get(f"/api/v1/projects/{project_id}")
    assert fetched.status_code == 200
    assert fetched.json()["id"] == project_id

    updated = client.patch(
        f"/api/v1/projects/{project_id}",
        json={"title": "Updated campaign", "status": "in_progress"},
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated campaign"
    assert updated.json()["status"] == "in_progress"

    deleted = client.delete(f"/api/v1/projects/{project_id}")
    assert deleted.status_code == 204
    assert client.get(f"/api/v1/projects/{project_id}").status_code == 404


def test_project_title_cannot_be_blank(client: TestClient):
    response = client.post("/api/v1/projects", json={"title": "   "})

    assert response.status_code == 422
