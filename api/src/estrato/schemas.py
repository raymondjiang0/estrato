from pydantic import BaseModel, ConfigDict, Field


class DriverIn(BaseModel):
    id: str
    s: float
    atHi: float
    atLo: float
    sigma: float = Field(ge=0)


class ZoneIn(BaseModel):
    id: str
    name: str
    aisc: float
    capex: float = Field(ge=0)
    rate_tpm: float = Field(ge=0)
    plant_cap_tpm: float = Field(ge=0)


class ParamsIn(BaseModel):
    hurdle: float = 15.0
    disc: float = 5.0
    horizon: int = 8
    royalty: float = 2.5


class ForecastRequest(BaseModel):
    anchor: float
    drivers: list[DriverIn]
    n_draws: int = 10000
    seed: int | None = 42


class PercentileOut(BaseModel):
    p5: float
    p10: float
    p50: float
    p90: float
    p95: float
    mean: float


class ContributionOut(BaseModel):
    id: str
    name: str
    effect_pct: float
    contribution_usd: float


class ScenarioTriplet(BaseModel):
    id: str
    name: str
    price: float


class DerivedScenarios(BaseModel):
    bear: ScenarioTriplet
    base: ScenarioTriplet
    bull: ScenarioTriplet


class HistogramOut(BaseModel):
    edges: list[float]
    counts: list[int]


class ForecastResponse(BaseModel):
    central: float
    percentiles: PercentileOut
    histogram: HistogramOut
    attribution: list[ContributionOut]
    derived_scenarios: DerivedScenarios


class AllocateRequest(BaseModel):
    active_price: float
    p10_price: float
    zones: list[ZoneIn]
    params: ParamsIn
    active_scenario_name: str = "Base"


class ZoneEconomicsOut(BaseModel):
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


class RankEntry(BaseModel):
    zone_id: str
    capital_eff: float


class RecommendationFactsOut(BaseModel):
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
    ranking: list[RankEntry]
    active_scenario_name: str


class AllocateResponse(BaseModel):
    per_zone: list[ZoneEconomicsOut]
    recommendation: RecommendationFactsOut


class RunRequest(BaseModel):
    anchor: float
    drivers: list[DriverIn]
    zones: list[ZoneIn]
    params: ParamsIn
    n_draws: int = 10000
    seed: int | None = 42
    active_scenario_id: str = "base"


class RunResponse(BaseModel):
    forecast: ForecastResponse
    allocation: AllocateResponse
    active_scenario_id: str


class ScenarioSummary(BaseModel):
    id: str
    name: str
    narrative: str
    updated_at: str


class ScenarioDetail(BaseModel):
    id: str
    name: str
    narrative: str
    payload: dict
    updated_at: str


class ScenarioSaveRequest(BaseModel):
    name: str
    narrative: str = ""
    payload: dict
