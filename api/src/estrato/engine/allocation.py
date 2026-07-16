from __future__ import annotations

from collections.abc import Sequence

from estrato.engine.types import Params, RecommendationFacts, Zone, ZoneEconomics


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


def allocate(
    zones: Sequence[Zone],
    active_price: float,
    p10_price: float,
    params: Params,
    active_scenario_name: str,
) -> tuple[list[ZoneEconomics], RecommendationFacts]:
    per_zone: list[ZoneEconomics] = []
    for z in zones:
        econ = evaluate_zone(z, active_price, params)
        p10_npv = _npv_at(z, p10_price, params) if z.capex > 0 else None
        status = zone_status(z, active_price, p10_price, params)
        p10_slack = p10_npv if p10_npv is not None else None
        per_zone.append(
            ZoneEconomics(
                id=econ.id,
                prod_tpy=econ.prod_tpy,
                unit_margin_usd=econ.unit_margin_usd,
                npv_musd=econ.npv_musd,
                irr_pct=econ.irr_pct,
                capital_eff=econ.capital_eff,
                npv_at_p10_musd=p10_npv,
                p10_slack_musd=p10_slack,
                payback_yr=econ.payback_yr,
                status=status,
            )
        )

    ranked = sorted(
        [(z.id, e.capital_eff) for z, e in zip(zones, per_zone) if e.status == "go" and e.capital_eff is not None],
        key=lambda t: t[1],
        reverse=True,
    )

    fundable_indices = [i for i, (z, e) in enumerate(zip(zones, per_zone)) if e.status == "go" and z.capex > 0]
    oxide = zones[0]
    oxide_econ = per_zone[0]

    if not fundable_indices:
        p10_ok = oxide_econ.unit_margin_usd > 0 and (
            _unit_margin(p10_price, oxide, params.royalty) > 0
        )
        rec = RecommendationFacts(
            zone_id=oxide.id,
            zone_name=oxide.name,
            capital_deployed_musd=0.0,
            prod_tpy=oxide_econ.prod_tpy,
            rate_tpm=_achievable_tpm(oxide),
            payback_yr=None,
            npv_at_active_musd=oxide_econ.npv_musd,
            p10_price_usd=p10_price,
            npv_at_p10_musd=None,
            p10_slack_musd=None,
            p10_test_passed=p10_ok,
            rate_limited=False,
            deepest_index=0,
            best_increment_zone_id=None,
            best_increment_capital_eff=None,
            ranking=ranked,
            active_scenario_name=active_scenario_name,
        )
        return per_zone, rec

    deepest = max(fundable_indices)
    deepest_zone = zones[deepest]
    deepest_econ = per_zone[deepest]
    capital = sum(zones[i].capex for i in range(1, deepest + 1))
    payback = capital / (deepest_econ.prod_tpy * deepest_econ.unit_margin_usd / 1e6) if capital > 0 else None
    best = ranked[0] if ranked else (None, None)
    rate_limited = deepest_zone.rate_tpm < deepest_zone.plant_cap_tpm

    rec = RecommendationFacts(
        zone_id=deepest_zone.id,
        zone_name=deepest_zone.name,
        capital_deployed_musd=capital,
        prod_tpy=deepest_econ.prod_tpy,
        rate_tpm=_achievable_tpm(deepest_zone),
        payback_yr=payback,
        npv_at_active_musd=deepest_econ.npv_musd,
        p10_price_usd=p10_price,
        npv_at_p10_musd=deepest_econ.npv_at_p10_musd,
        p10_slack_musd=deepest_econ.p10_slack_musd,
        p10_test_passed=True,
        rate_limited=rate_limited,
        deepest_index=deepest,
        best_increment_zone_id=best[0],
        best_increment_capital_eff=best[1],
        ranking=ranked,
        active_scenario_name=active_scenario_name,
    )
    return per_zone, rec
