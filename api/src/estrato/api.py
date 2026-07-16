import re
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .db import get_session
from .engine.allocation import allocate as engine_allocate
from .engine.forecast import forecast as engine_forecast
from .engine.scenarios import derive_scenarios
from .engine.types import Driver, Params, Zone
from .models import Scenario
from .schemas import (
    AllocateRequest,
    AllocateResponse,
    ForecastRequest,
    ForecastResponse,
    RunRequest,
    RunResponse,
    ScenarioDetail,
    ScenarioSaveRequest,
    ScenarioSummary,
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


def _slugify(name: str) -> str:
    slug = re.sub(r"[^a-z0-9-]+", "-", name.lower()).strip("-")
    return slug or f"scenario-{uuid.uuid4().hex[:8]}"


@router.get("/scenarios", response_model=list[ScenarioSummary])
def list_scenarios(session: Session = Depends(get_session)) -> list[ScenarioSummary]:
    rows = session.query(Scenario).order_by(Scenario.updated_at.desc()).all()
    return [
        ScenarioSummary(
            id=r.id, name=r.name, narrative=r.narrative, updated_at=r.updated_at.isoformat()
        )
        for r in rows
    ]


@router.get("/scenarios/{scenario_id}", response_model=ScenarioDetail)
def get_scenario(scenario_id: str, session: Session = Depends(get_session)) -> ScenarioDetail:
    row = session.get(Scenario, scenario_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return ScenarioDetail(
        id=row.id,
        name=row.name,
        narrative=row.narrative,
        payload=row.payload,
        updated_at=row.updated_at.isoformat(),
    )


@router.post("/scenarios", response_model=ScenarioDetail)
def save_scenario(
    req: ScenarioSaveRequest, session: Session = Depends(get_session)
) -> ScenarioDetail:
    scenario_id = _slugify(req.name)
    if session.get(Scenario, scenario_id) is not None:
        scenario_id = f"{scenario_id}-{uuid.uuid4().hex[:6]}"
    row = Scenario(
        id=scenario_id,
        name=req.name,
        narrative=req.narrative,
        payload=req.payload,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    session.add(row)
    session.commit()
    return ScenarioDetail(
        id=row.id,
        name=row.name,
        narrative=row.narrative,
        payload=row.payload,
        updated_at=row.updated_at.isoformat(),
    )
