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
