# Estrato

Graphite price forecast and mine capital-allocation decision-support tool for South Star Battery Metals' Santa Cruz project.

## Run

Requires Docker:

    docker compose up

Or run locally (uv + pnpm required):

    make dev

Frontend on http://localhost:5173, API on http://localhost:8000.

## Test

    make test

## Structure

- `api/` — FastAPI + pure-function engines (forecast, allocation).
- `web/` — React + TS frontend, Vite dev server.
- `docs/superpowers/` — design spec and implementation plan.

See `docs/superpowers/specs/2026-07-15-estrato-design.md` for the design rationale.
