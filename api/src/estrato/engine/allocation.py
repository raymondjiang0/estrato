from __future__ import annotations


def npv(annual_musd: float, disc_pct: float, horizon_yrs: int, capex_musd: float) -> float:
    r = disc_pct / 100.0
    if r == 0:
        annuity_factor = float(horizon_yrs)
    else:
        annuity_factor = (1 - (1 + r) ** -horizon_yrs) / r
    return annual_musd * annuity_factor - capex_musd


def irr(annual_musd: float, horizon_yrs: int, capex_musd: float) -> float | None:
    if capex_musd <= 0:
        return None
    if annual_musd <= 0:
        return None
    lo, hi = 0.0, 5.0

    def f(r: float) -> float:
        return sum(annual_musd / (1 + r) ** t for t in range(1, horizon_yrs + 1)) - capex_musd

    if f(hi) > 0:
        return None
    if f(lo) < 0:
        return None
    for _ in range(80):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2 * 100
