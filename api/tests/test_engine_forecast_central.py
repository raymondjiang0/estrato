import json
from pathlib import Path

import pytest

from estrato.engine.forecast import central_price, driver_effect
from estrato.engine.types import Driver


FIXTURE = json.loads((Path(__file__).parent / "fixtures/central_price_cases.json").read_text())


def test_driver_effect_positive_lean_uses_atHi():
    d = Driver(id="china", s=0.5, atHi=30, atLo=-15, sigma=8)
    assert driver_effect(d, 0.5) == pytest.approx(15.0)


def test_driver_effect_negative_lean_uses_atLo():
    d = Driver(id="china", s=-0.5, atHi=30, atLo=-15, sigma=8)
    assert driver_effect(d, -0.5) == pytest.approx(-7.5)


@pytest.mark.parametrize("case", FIXTURE["cases"], ids=lambda c: c["name"])
def test_central_price_fixture(case):
    drivers = [Driver(**d) for d in case["drivers"]]
    result = central_price(case["anchor"], drivers)
    assert result == pytest.approx(case["expected_central"], abs=FIXTURE["tolerance"])
