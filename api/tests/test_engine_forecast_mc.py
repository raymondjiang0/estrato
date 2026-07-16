import numpy as np
import pytest

from estrato.engine.forecast import histogram, monte_carlo, percentiles
from estrato.engine.types import Driver


BASE_DRIVERS = [
    Driver("china", 0.30, 30, -15, 8),
    Driver("demand", 0.0, 18, -18, 7),
    Driver("supply", -0.20, -22, 8, 6),
    Driver("silicon", -0.20, -16, 0, 4),
    Driver("tariff", 0.40, 14, -8, 5),
    Driver("flake", 0.0, 15, -10, 5),
]


def test_monte_carlo_shape_and_floor():
    rng = np.random.default_rng(42)
    samples = monte_carlo(1300.0, BASE_DRIVERS, n_draws=10000, rng=rng)
    assert samples.shape == (10000,)
    assert (samples >= 300.0).all()


def test_monte_carlo_seeded_reproducible():
    a = monte_carlo(1300.0, BASE_DRIVERS, 10000, np.random.default_rng(42))
    b = monte_carlo(1300.0, BASE_DRIVERS, 10000, np.random.default_rng(42))
    np.testing.assert_array_equal(a, b)


def test_monte_carlo_median_near_central():
    rng = np.random.default_rng(42)
    samples = monte_carlo(1300.0, BASE_DRIVERS, 10000, rng)
    p50 = float(np.median(samples))
    assert 1450 < p50 < 1550


def test_percentiles_ordering():
    rng = np.random.default_rng(42)
    samples = monte_carlo(1300.0, BASE_DRIVERS, 10000, rng)
    p = percentiles(samples)
    assert p.p5 <= p.p10 <= p.p50 <= p.p90 <= p.p95


def test_histogram_edge_clamping_preserves_count():
    samples = np.array([100.0, 500.0, 3000.0, 5000.0])
    edges, counts = histogram(samples, bins=4, lo=200.0, hi=2000.0)
    assert sum(counts) == 4
    assert len(edges) == 5


def test_histogram_edges_span_range():
    edges, _ = histogram(np.array([1000.0]), bins=10, lo=500.0, hi=1500.0)
    assert edges[0] == 500.0
    assert edges[-1] == 1500.0
