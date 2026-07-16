import pytest

from estrato.engine.allocation import allocate
from estrato.engine.types import Params, Zone


DEFAULT_ZONES = [
    Zone("oxide", "Oxide", aisc=480, capex=0, rate_tpm=1000, plant_cap_tpm=1000),
    Zone("trans", "Transition", aisc=750, capex=35, rate_tpm=2200, plant_cap_tpm=2083),
    Zone("fresh", "Fresh rock", aisc=980, capex=75, rate_tpm=3050, plant_cap_tpm=4167),
]


def test_base_seed_recommends_transition_not_fresh():
    per_zone, rec = allocate(DEFAULT_ZONES, active_price=1520, p10_price=1259, params=Params(), active_scenario_name="Base")
    statuses = {e.id: e.status for e in per_zone}
    assert statuses["oxide"] == "go"
    assert statuses["trans"] == "go"
    assert statuses["fresh"] == "hold"
    assert rec.zone_id == "trans"
    assert rec.capital_deployed_musd == 35
    assert rec.p10_test_passed is True
    assert rec.npv_at_p10_musd is not None and rec.npv_at_p10_musd > 0


def test_bull_seed_funds_through_fresh():
    per_zone, rec = allocate(DEFAULT_ZONES, active_price=1751, p10_price=1428, params=Params(), active_scenario_name="Bull")
    statuses = {e.id: e.status for e in per_zone}
    assert statuses["trans"] == "go"
    assert statuses["fresh"] == "go"
    assert rec.zone_id == "fresh"
    assert rec.capital_deployed_musd == 35 + 75
    assert rec.rate_limited is True
    assert rec.best_increment_zone_id == "trans"


def test_bear_seed_holds_at_oxide():
    per_zone, rec = allocate(DEFAULT_ZONES, active_price=969, p10_price=802, params=Params(), active_scenario_name="Bear")
    assert rec.zone_id == "oxide"
    assert rec.capital_deployed_musd == 0
    assert rec.p10_test_passed is True


def test_deep_bear_run_to_contract():
    per_zone, rec = allocate(DEFAULT_ZONES, active_price=400, p10_price=350, params=Params(), active_scenario_name="Deep Bear")
    assert rec.zone_id == "oxide"
    assert rec.p10_test_passed is False


def test_ranking_orders_by_capital_efficiency_descending():
    per_zone, rec = allocate(DEFAULT_ZONES, active_price=1751, p10_price=1428, params=Params(), active_scenario_name="Bull")
    effs = [eff for _, eff in rec.ranking]
    assert effs == sorted(effs, reverse=True)
