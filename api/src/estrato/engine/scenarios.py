from .types import PercentileSet


def derive_scenarios(p: PercentileSet) -> dict[str, dict]:
    return {
        "bear": {"id": "bear", "name": "Bear · P10", "price": p.p10},
        "base": {"id": "base", "name": "Base · P50", "price": p.p50},
        "bull": {"id": "bull", "name": "Bull · P90", "price": p.p90},
    }
