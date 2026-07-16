import json
import re

from fastapi.testclient import TestClient

from estrato.main import app
from estrato.seed_data import SEED_SCENARIOS

client = TestClient(app)


def _seed_payload(seed_id: str) -> dict:
    return next(s for s in SEED_SCENARIOS if s["id"] == seed_id)["payload"]


def test_forecast_returns_full_shape():
    p = _seed_payload("base-2026-consensus")
    r = client.post("/api/forecast", json={"anchor": p["anchor"], "drivers": p["drivers"]})
    assert r.status_code == 200
    body = r.json()
    assert "central" in body
    assert body["percentiles"]["p10"] < body["percentiles"]["p50"] < body["percentiles"]["p90"]
    assert len(body["histogram"]["counts"]) == 32
    assert body["derived_scenarios"]["base"]["price"] == body["percentiles"]["p50"]


def test_no_infinity_in_response():
    p = _seed_payload("base-2026-consensus")
    r = client.post("/api/forecast", json={"anchor": p["anchor"], "drivers": p["drivers"]})
    # JSON must not contain 'Infinity' / 'NaN' — they'd break JSON.parse in the browser
    assert not re.search(r"\bInfinity\b|\bNaN\b", r.text)


def test_run_end_to_end_base_seed():
    p = _seed_payload("base-2026-consensus")
    r = client.post("/api/run", json=p)
    assert r.status_code == 200
    body = r.json()
    assert body["allocation"]["recommendation"]["zone_id"] == "trans"
    assert body["allocation"]["recommendation"]["capital_deployed_musd"] == 35


def test_run_end_to_end_bull_seed():
    p = _seed_payload("bull-balama-disruption")
    r = client.post("/api/run", json=p)
    body = r.json()
    assert body["allocation"]["recommendation"]["zone_id"] == "fresh"
    assert body["allocation"]["recommendation"]["capital_deployed_musd"] == 110
    assert body["allocation"]["recommendation"]["rate_limited"] is True


def test_run_end_to_end_bear_seed():
    p = _seed_payload("bear-demand-disappoints")
    r = client.post("/api/run", json=p)
    body = r.json()
    assert body["allocation"]["recommendation"]["zone_id"] == "oxide"
    assert body["allocation"]["recommendation"]["capital_deployed_musd"] == 0


def test_allocate_null_for_capex_zero_zone():
    p = _seed_payload("base-2026-consensus")
    r = client.post(
        "/api/allocate",
        json={
            "active_price": 1520,
            "p10_price": 1259,
            "zones": p["zones"],
            "params": p["params"],
            "active_scenario_name": "Base",
        },
    )
    body = r.json()
    oxide = next(z for z in body["per_zone"] if z["id"] == "oxide")
    assert oxide["irr_pct"] is None
    assert oxide["capital_eff"] is None
    assert oxide["payback_yr"] is None
