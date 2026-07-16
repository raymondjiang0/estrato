# Estrato

Graphite price forecast → mine capital-allocation decision-support for South Star Battery Metals' Santa Cruz project (TSXV: STS).

## What it does

Two engines wired end-to-end:

- **Forecast** — a transparent driver model + 10,000-draw Monte Carlo, no trained ML. Six market forces × hand-set sensitivities × Normal noise → P10/P50/P90 band.
- **Allocation** — each weathering horizon (oxide / transition / fresh) tested against three gates: operating breakeven, hurdle-rate NPV/IRR, and a P10-downside test. Fundable expansions ranked by NPV per dollar of capex.

Four seed scenarios ship in the demo — Base (2026 consensus), Bear (silicon accelerates), Bull (Balama disruption), and STS Internal (placeholder for real PFS data).

## Run

Requires Docker:

    docker compose up

Or run locally (Python 3.12, uv, Node 20, pnpm):

    make dev

The web app is on http://localhost:5173 and the API on http://localhost:8000.

## Test

    make test

## Design

See `docs/superpowers/specs/2026-07-15-estrato-design.md` for the design rationale. Everything currently labeled "benchmark proxy" is a slot for STS's real PFS numbers — plugging them in is a one-file swap.
