from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app import models  # noqa: F401
from app.main import app

ORIGIN = {"Origin": "http://localhost:3000"}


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


def register(client: TestClient, email: str) -> dict:
    response = client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "correct-horse-battery-7"},
        headers=ORIGIN,
    )
    assert response.status_code == 201, response.text
    assert "httponly" in response.headers.get("set-cookie", "").lower()
    return response.json()


def test_health_endpoint_returns_service_status(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_api_root_is_honest_about_generation_status(client: TestClient):
    response = client.get("/api/v1")
    assert response.status_code == 200
    assert response.json()["video_generation_enabled"] is False


def test_project_endpoints_require_authentication(client: TestClient):
    assert client.get("/api/v1/projects").status_code == 401
    assert client.post(
        "/api/v1/projects", json={"title": "Private project"}, headers=ORIGIN
    ).status_code == 401


def test_register_login_and_logout(client: TestClient):
    user = register(client, "Creator@Example.com")
    assert user["email"] == "creator@example.com"
    assert client.get("/api/v1/auth/me").json()["id"] == user["id"]

    logged_out = client.post("/api/v1/auth/logout", headers=ORIGIN)
    assert logged_out.status_code == 204
    assert client.get("/api/v1/auth/me").status_code == 401

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "CREATOR@example.com", "password": "correct-horse-battery-7"},
        headers=ORIGIN,
    )
    assert login.status_code == 200
    assert login.json()["id"] == user["id"]


def test_registration_rejects_weak_password_and_duplicate_email(client: TestClient):
    weak = client.post(
        "/api/v1/auth/register",
        json={"email": "weak@example.com", "password": "short"},
        headers=ORIGIN,
    )
    assert weak.status_code == 422

    register(client, "duplicate@example.com")
    duplicate = client.post(
        "/api/v1/auth/register",
        json={"email": "DUPLICATE@example.com", "password": "correct-horse-battery-7"},
        headers=ORIGIN,
    )
    assert duplicate.status_code == 409


def test_project_crud_lifecycle(client: TestClient):
    register(client, "owner@example.com")
    created = client.post(
        "/api/v1/projects",
        json={
            "title": "Brand launch campaign",
            "description": "First persistent project",
            "project_type": "advertisement",
        },
        headers=ORIGIN,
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
        headers=ORIGIN,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated campaign"
    assert updated.json()["status"] == "in_progress"

    deleted = client.delete(f"/api/v1/projects/{project_id}", headers=ORIGIN)
    assert deleted.status_code == 204
    assert client.get(f"/api/v1/projects/{project_id}").status_code == 404


def test_users_cannot_read_update_or_delete_another_users_project(client: TestClient):
    register(client, "first@example.com")
    created = client.post(
        "/api/v1/projects", json={"title": "First user's private work"}, headers=ORIGIN
    )
    assert created.status_code == 201
    project_id = created.json()["id"]

    client.post("/api/v1/auth/logout", headers=ORIGIN)
    register(client, "second@example.com")

    assert client.get("/api/v1/projects").json() == []
    assert client.get(f"/api/v1/projects/{project_id}").status_code == 404
    assert client.patch(
        f"/api/v1/projects/{project_id}", json={"title": "Hijacked"}, headers=ORIGIN
    ).status_code == 404
    assert client.delete(f"/api/v1/projects/{project_id}", headers=ORIGIN).status_code == 404


def test_mutations_reject_untrusted_origin(client: TestClient):
    register(client, "origin@example.com")
    response = client.post(
        "/api/v1/projects",
        json={"title": "Blocked cross-site request"},
        headers={"Origin": "https://attacker.example"},
    )
    assert response.status_code == 403


def test_project_title_cannot_be_blank(client: TestClient):
    register(client, "blank@example.com")
    response = client.post(
        "/api/v1/projects", json={"title": "   "}, headers=ORIGIN
    )
    assert response.status_code == 422
