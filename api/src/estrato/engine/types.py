from dataclasses import dataclass, field


@dataclass(frozen=True)
class Driver:
    id: str
    s: float
    atHi: float
    atLo: float
    sigma: float


@dataclass(frozen=True)
class Zone:
    id: str
    name: str
    aisc: float
    capex: float
    rate_tpm: float
    plant_cap_tpm: float


@dataclass(frozen=True)
class Params:
    hurdle: float = 15.0
    disc: float = 5.0
    horizon: int = 8
    royalty: float = 2.5


@dataclass(frozen=True)
class Contribution:
    id: str
    name: str
    effect_pct: float
    contribution_usd: float


@dataclass(frozen=True)
class PercentileSet:
    p5: float
    p10: float
    p50: float
    p90: float
    p95: float
    mean: float


@dataclass(frozen=True)
class ForecastResult:
    central: float
    percentiles: PercentileSet
    histogram_edges: list[float]
    histogram_counts: list[int]
    attribution: list[Contribution]
    samples: list[float] = field(default_factory=list)


@dataclass(frozen=True)
class ZoneEconomics:
    id: str
    prod_tpy: float
    unit_margin_usd: float
    npv_musd: float
    irr_pct: float | None
    capital_eff: float | None
    npv_at_p10_musd: float | None
    p10_slack_musd: float | None
    payback_yr: float | None
    status: str


@dataclass(frozen=True)
class RecommendationFacts:
    zone_id: str
    zone_name: str
    capital_deployed_musd: float
    prod_tpy: float
    rate_tpm: float
    payback_yr: float | None
    npv_at_active_musd: float
    p10_price_usd: float
    npv_at_p10_musd: float | None
    p10_slack_musd: float | None
    p10_test_passed: bool
    rate_limited: bool
    deepest_index: int
    best_increment_zone_id: str | None
    best_increment_capital_eff: float | None
    ranking: list[tuple[str, float]]
    active_scenario_name: str
