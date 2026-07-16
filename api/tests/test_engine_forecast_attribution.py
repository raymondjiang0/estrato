import numpy as np
import pytest

from estrato.engine.forecast import attribution, central_price, forecast
from estrato.engine.types import Driver


BASE_DRIVERS = [
    Driver("china", 0.30, 30, -15, 8),
    Driver("demand", 0.0, 18, -18, 7),
    Driver("supply", -0.20, -22, 8, 6),
    Driver("silicon", -0.20, -16, 0, 4),
    Driver("tariff", 0.40, 14, -8, 5),
    Driver("flake", 0.0, 15, -10, 5),
]


def test_attribution_sums_to_central_minus_anchor():
    contribs = attribution(1300.0, BASE_DRIVERS)
    total = sum(c.contribution_usd for c in contribs)
    expected = central_price(1300.0, BASE_DRIVERS) - 1300.0
    assert total == pytest.approx(expected, abs=1e-6)


def test_attribution_preserves_driver_order():
    contribs = attribution(1300.0, BASE_DRIVERS)
    assert [c.id for c in contribs] == [d.id for d in BASE_DRIVERS]


def test_attribution_includes_driver_names():
    contribs = attribution(1300.0, BASE_DRIVERS)
    china = next(c for c in contribs if c.id == "china")
    assert "China" in china.name


def test_forecast_composition_returns_all_fields():
    result = forecast(anchor=1300.0, drivers=BASE_DRIVERS, n_draws=10000, seed=42)
    assert result.central == pytest.approx(1520.28, abs=0.5)
    assert result.percentiles.p10 < result.percentiles.p50 < result.percentiles.p90
    assert len(result.attribution) == 6
    assert len(result.histogram_edges) == len(result.histogram_counts) + 1
    assert sum(result.histogram_counts) == 10000


def test_forecast_seeded_reproducible():
    a = forecast(1300.0, BASE_DRIVERS, 10000, seed=42)
    b = forecast(1300.0, BASE_DRIVERS, 10000, seed=42)
    assert a.percentiles.p50 == b.percentiles.p50
    assert a.percentiles.p10 == b.percentiles.p10
