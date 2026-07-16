from fastapi.testclient import TestClient

from estrato.main import app

client = TestClient(app)


def test_list_scenarios_returns_four_seeds():
    r = client.get("/api/scenarios")
    assert r.status_code == 200
    ids = [s["id"] for s in r.json()]
    assert "base-2026-consensus" in ids
    assert "bull-balama-disruption" in ids
    assert len(ids) >= 4


def test_get_scenario_by_id_returns_payload():
    r = client.get("/api/scenarios/base-2026-consensus")
    assert r.status_code == 200
    body = r.json()
    assert body["id"] == "base-2026-consensus"
    assert body["payload"]["anchor"] == 1300
    assert len(body["payload"]["drivers"]) == 6


def test_get_missing_scenario_returns_404():
    r = client.get("/api/scenarios/does-not-exist")
    assert r.status_code == 404


def test_save_scenario_roundtrip():
    payload = {
        "name": "Custom test scenario",
        "narrative": "test",
        "payload": {"anchor": 1400, "drivers": [], "zones": [], "params": {}, "active_scenario_id": "base"},
    }
    r = client.post("/api/scenarios", json=payload)
    assert r.status_code == 200
    body = r.json()
    saved_id = body["id"]
    r2 = client.get(f"/api/scenarios/{saved_id}")
    assert r2.status_code == 200
    assert r2.json()["payload"]["anchor"] == 1400
