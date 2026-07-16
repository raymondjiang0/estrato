import pytest

from estrato.engine.allocation import evaluate_zone, zone_status
from estrato.engine.types import Params, Zone


OXIDE = Zone("oxide", "Oxide", aisc=480, capex=0, rate_tpm=1000, plant_cap_tpm=1000)
TRANS = Zone("trans", "Transition", aisc=750, capex=35, rate_tpm=2200, plant_cap_tpm=2083)
FRESH = Zone("fresh", "Fresh rock", aisc=980, capex=75, rate_tpm=3050, plant_cap_tpm=4167)
P = Params()


def test_oxide_zero_capex_has_none_irr():
    econ = evaluate_zone(OXIDE, price=1300, params=P)
    assert econ.irr_pct is None
    assert econ.capital_eff is None
    assert econ.payback_yr is None
    assert econ.unit_margin_usd == pytest.approx(1300 * 0.975 - 480, abs=1)


def test_transition_at_base_price():
    econ = evaluate_zone(TRANS, price=1520, params=P)
    assert econ.prod_tpy == pytest.approx(25000, abs=10)
    assert econ.unit_margin_usd == pytest.approx(1520 * 0.975 - 750, abs=1)
    assert econ.npv_musd > 0
    assert econ.irr_pct is not None and econ.irr_pct > 15


def test_zone_status_oxide_go_when_margin_positive():
    assert zone_status(OXIDE, active_price=1300, p10_price=1000, params=P) == "go"


def test_zone_status_oxide_no_when_margin_negative():
    assert zone_status(OXIDE, active_price=400, p10_price=350, params=P) == "no"


def test_zone_status_transition_go_when_all_bars_pass():
    assert zone_status(TRANS, active_price=1520, p10_price=1259, params=P) == "go"


def test_zone_status_fresh_hold_when_p10_fails():
    assert zone_status(FRESH, active_price=1520, p10_price=1259, params=P) == "hold"


def test_zone_status_transition_hold_when_hurdle_fails():
    assert zone_status(TRANS, active_price=969, p10_price=802, params=P) == "hold"


def test_zone_status_fresh_no_when_margin_negative():
    assert zone_status(FRESH, active_price=900, p10_price=750, params=P) == "no"
