from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint_returns_service_status():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "saeed-ai-studio-api",
        "version": "0.1.0",
    }


def test_api_root_is_honest_about_generation_status():
    response = client.get("/api/v1")

    assert response.status_code == 200
    payload = response.json()
    assert payload["name"] == "Saeed AI Studio"
    assert payload["video_generation_enabled"] is False
