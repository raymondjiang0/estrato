from fastapi import APIRouter

from .engine.allocation import allocate as engine_allocate
from .engine.forecast import forecast as engine_forecast
from .engine.scenarios import derive_scenarios
from .engine.types import Driver, Params, Zone
from .schemas import (
    AllocateRequest,
    AllocateResponse,
    ForecastRequest,
    ForecastResponse,
    RunRequest,
    RunResponse,
)

router = APIRouter(prefix="/api")


def _to_drivers(items):
    return [Driver(**d.model_dump()) for d in items]


def _to_zones(items):
    return [Zone(**z.model_dump()) for z in items]


@router.post("/forecast", response_model=ForecastResponse)
def forecast_endpoint(req: ForecastRequest) -> ForecastResponse:
    drivers = _to_drivers(req.drivers)
    result = engine_forecast(anchor=req.anchor, drivers=drivers, n_draws=req.n_draws, seed=req.seed)
    return ForecastResponse(
        central=result.central,
        percentiles=result.percentiles.__dict__,
        histogram={"edges": result.histogram_edges, "counts": result.histogram_counts},
        attribution=[c.__dict__ for c in result.attribution],
        derived_scenarios=derive_scenarios(result.percentiles),
    )


@router.post("/allocate", response_model=AllocateResponse)
def allocate_endpoint(req: AllocateRequest) -> AllocateResponse:
    zones = _to_zones(req.zones)
    params = Params(**req.params.model_dump())
    per_zone, rec = engine_allocate(zones, req.active_price, req.p10_price, params, req.active_scenario_name)
    return AllocateResponse(
        per_zone=[z.__dict__ for z in per_zone],
        recommendation={
            **rec.__dict__,
            "ranking": [{"zone_id": zid, "capital_eff": eff} for zid, eff in rec.ranking],
        },
    )


@router.post("/run", response_model=RunResponse)
def run_endpoint(req: RunRequest) -> RunResponse:
    drivers = _to_drivers(req.drivers)
    zones = _to_zones(req.zones)
    params = Params(**req.params.model_dump())
    fcast = engine_forecast(anchor=req.anchor, drivers=drivers, n_draws=req.n_draws, seed=req.seed)
    active_price = fcast.percentiles.p50
    p10_price = fcast.percentiles.p10
    scenario_name_map = {"bear": "Bear · P10", "base": "Base · P50", "bull": "Bull · P90"}
    per_zone, rec = engine_allocate(
        zones, active_price, p10_price, params, scenario_name_map.get(req.active_scenario_id, "Base")
    )
    return RunResponse(
        forecast=ForecastResponse(
            central=fcast.central,
            percentiles=fcast.percentiles.__dict__,
            histogram={"edges": fcast.histogram_edges, "counts": fcast.histogram_counts},
            attribution=[c.__dict__ for c in fcast.attribution],
            derived_scenarios=derive_scenarios(fcast.percentiles),
        ),
        allocation=AllocateResponse(
            per_zone=[z.__dict__ for z in per_zone],
            recommendation={
                **rec.__dict__,
                "ranking": [{"zone_id": zid, "capital_eff": eff} for zid, eff in rec.ranking],
            },
        ),
        active_scenario_id=req.active_scenario_id,
    )
