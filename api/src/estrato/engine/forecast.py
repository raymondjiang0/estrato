from collections.abc import Sequence

import numpy as np

from .types import Contribution, Driver, ForecastResult, PercentileSet


DRIVER_NAMES: dict[str, str] = {
    "china": "China export policy",
    "demand": "EV / anode demand",
    "supply": "Ex-China new supply",
    "silicon": "Silicon-anode uptake",
    "tariff": "US tariff / friend-shoring",
    "flake": "Coarse-flake capture",
}

MIN_PRICE = 300.0


def driver_effect(d: Driver, s: float) -> float:
    return s * d.atHi if s >= 0 else -s * d.atLo


def central_price(anchor: float, drivers: Sequence[Driver]) -> float:
    price = anchor
    for d in drivers:
        price *= 1 + driver_effect(d, d.s) / 100
    return price


def monte_carlo(
    anchor: float,
    drivers: Sequence[Driver],
    n_draws: int,
    rng: np.random.Generator,
) -> np.ndarray:
    base_effects = np.array([driver_effect(d, d.s) for d in drivers])
    sigmas = np.array([d.sigma for d in drivers])
    noise = rng.normal(loc=0.0, scale=sigmas, size=(n_draws, len(drivers)))
    perturbed = (base_effects + noise) / 100.0
    factors = 1.0 + perturbed
    prices = anchor * np.prod(factors, axis=1)
    return np.maximum(prices, MIN_PRICE)


def percentiles(samples: np.ndarray) -> PercentileSet:
    p5, p10, p50, p90, p95 = np.percentile(samples, [5, 10, 50, 90, 95])
    return PercentileSet(
        p5=float(p5),
        p10=float(p10),
        p50=float(p50),
        p90=float(p90),
        p95=float(p95),
        mean=float(samples.mean()),
    )


def histogram(
    samples: np.ndarray,
    bins: int,
    lo: float,
    hi: float,
) -> tuple[list[float], list[int]]:
    edges = np.linspace(lo, hi, bins + 1)
    bin_width = (hi - lo) / bins
    indices = np.clip(((samples - lo) / bin_width).astype(int), 0, bins - 1)
    counts = np.bincount(indices, minlength=bins)[:bins]
    return edges.tolist(), counts.tolist()


HISTOGRAM_BINS = 32
HISTOGRAM_LO = 600.0
HISTOGRAM_HI = 2600.0


def attribution(anchor: float, drivers: Sequence[Driver]) -> list[Contribution]:
    contributions: list[Contribution] = []
    running = anchor
    for d in drivers:
        effect_pct = driver_effect(d, d.s)
        next_price = running * (1 + effect_pct / 100)
        contributions.append(
            Contribution(
                id=d.id,
                name=DRIVER_NAMES.get(d.id, d.id),
                effect_pct=effect_pct,
                contribution_usd=next_price - running,
            )
        )
        running = next_price
    return contributions


def forecast(
    anchor: float,
    drivers: Sequence[Driver],
    n_draws: int = 10000,
    seed: int | None = 42,
    bins: int = HISTOGRAM_BINS,
    lo: float = HISTOGRAM_LO,
    hi: float = HISTOGRAM_HI,
) -> ForecastResult:
    rng = np.random.default_rng(seed)
    samples = monte_carlo(anchor, drivers, n_draws, rng)
    edges, counts = histogram(samples, bins, lo, hi)
    return ForecastResult(
        central=central_price(anchor, drivers),
        percentiles=percentiles(samples),
        histogram_edges=edges,
        histogram_counts=counts,
        attribution=attribution(anchor, drivers),
        samples=samples.tolist(),
    )
