from fastapi.testclient import TestClient
from estrato.main import app

client = TestClient(app)


def test_healthz_returns_ok():
    response = client.get("/api/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
