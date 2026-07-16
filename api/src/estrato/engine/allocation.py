from __future__ import annotations

from estrato.engine.types import Params, Zone, ZoneEconomics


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


def _achievable_tpm(zone: Zone) -> float:
    return min(zone.rate_tpm, zone.plant_cap_tpm)


def _unit_margin(price: float, zone: Zone, royalty_pct: float) -> float:
    return price * (1 - royalty_pct / 100) - zone.aisc


def evaluate_zone(zone: Zone, price: float, params: Params) -> ZoneEconomics:
    prod_tpy = _achievable_tpm(zone) * 12
    unit = _unit_margin(price, zone, params.royalty)
    annual_musd = prod_tpy * unit / 1e6
    npv_val = npv(annual_musd, params.disc, params.horizon, zone.capex)
    irr_val = irr(annual_musd, params.horizon, zone.capex)
    capital_eff = None if zone.capex <= 0 else npv_val / zone.capex
    payback = None
    if zone.capex > 0 and annual_musd > 0:
        payback = zone.capex / annual_musd
    return ZoneEconomics(
        id=zone.id,
        prod_tpy=prod_tpy,
        unit_margin_usd=unit,
        npv_musd=npv_val,
        irr_pct=irr_val,
        capital_eff=capital_eff,
        npv_at_p10_musd=None,
        p10_slack_musd=None,
        payback_yr=payback,
        status="",
    )


def _npv_at(zone: Zone, price: float, params: Params) -> float:
    prod_tpy = _achievable_tpm(zone) * 12
    unit = _unit_margin(price, zone, params.royalty)
    annual = prod_tpy * unit / 1e6
    return npv(annual, params.disc, params.horizon, zone.capex)


def zone_status(zone: Zone, active_price: float, p10_price: float, params: Params) -> str:
    active_margin = _unit_margin(active_price, zone, params.royalty)
    if zone.capex <= 0:
        return "go" if active_margin > 0 else "no"
    if active_margin <= 0:
        return "no"
    econ = evaluate_zone(zone, active_price, params)
    bar2 = econ.npv_musd > 0 and (econ.irr_pct is not None and econ.irr_pct >= params.hurdle)
    p10_ok = _npv_at(zone, p10_price, params) > 0
    return "go" if bar2 and p10_ok else "hold"
