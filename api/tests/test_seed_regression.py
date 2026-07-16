import pytest

from estrato.engine.allocation import allocate
from estrato.engine.forecast import forecast
from estrato.engine.types import Driver, Params, Zone
from estrato.seed_data import SEED_SCENARIOS


def _seed_by_id(scenario_id: str) -> dict:
    return next(s for s in SEED_SCENARIOS if s["id"] == scenario_id)


def _run(seed_id: str):
    seed = _seed_by_id(seed_id)
    p = seed["payload"]
    drivers = [Driver(**d) for d in p["drivers"]]
    zones = [Zone(**z) for z in p["zones"]]
    params = Params(**p["params"])
    result = forecast(anchor=p["anchor"], drivers=drivers, n_draws=10000, seed=42)
    active_price = result.percentiles.p50
    p10_price = result.percentiles.p10
    per_zone, rec = allocate(zones, active_price, p10_price, params, seed["name"])
    return result, per_zone, rec


def test_base_seed_regression():
    result, per_zone, rec = _run("base-2026-consensus")
    assert 1450 < result.percentiles.p50 < 1580  # central ~1520, P50 ≈ central
    assert 1200 < result.percentiles.p10 < 1310
    statuses = {e.id: e.status for e in per_zone}
    assert statuses == {"oxide": "go", "trans": "go", "fresh": "hold"}
    assert rec.zone_id == "trans"
    assert rec.capital_deployed_musd == 35


def test_bear_seed_regression():
    result, per_zone, rec = _run("bear-demand-disappoints")
    assert 900 < result.percentiles.p50 < 1040
    statuses = {e.id: e.status for e in per_zone}
    assert statuses["oxide"] == "go"
    assert statuses["trans"] in {"hold", "no"}
    assert statuses["fresh"] == "no"
    assert rec.zone_id == "oxide"
    assert rec.capital_deployed_musd == 0


def test_bull_seed_regression():
    result, per_zone, rec = _run("bull-balama-disruption")
    assert 1650 < result.percentiles.p50 < 1850
    statuses = {e.id: e.status for e in per_zone}
    assert statuses == {"oxide": "go", "trans": "go", "fresh": "go"}
    assert rec.zone_id == "fresh"
    assert rec.capital_deployed_musd == 110
    assert rec.rate_limited is True


def test_sts_placeholder_recommends_zoneB():
    result, per_zone, rec = _run("sts-internal-placeholder")
    assert rec.zone_id == "zoneB"
    assert rec.capital_deployed_musd == 40
