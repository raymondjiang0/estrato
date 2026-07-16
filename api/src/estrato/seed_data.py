"""Canonical baseline scenarios per docs/superpowers/specs/2026-07-15-estrato-design.md §8.

Every number here is either sourced from public STS disclosures or flagged as a benchmark
proxy. Values are editable in the UI and stored per-scenario in the DB.
"""

DEFAULT_DRIVERS = [
    {"id": "china",   "s": 0.30,  "atHi": 30,  "atLo": -15, "sigma": 8},
    {"id": "demand",  "s": 0.00,  "atHi": 18,  "atLo": -18, "sigma": 7},
    {"id": "supply",  "s": -0.20, "atHi": -22, "atLo": 8,   "sigma": 6},
    {"id": "silicon", "s": -0.20, "atHi": -16, "atLo": 0,   "sigma": 4},
    {"id": "tariff",  "s": 0.40,  "atHi": 14,  "atLo": -8,  "sigma": 5},
    {"id": "flake",   "s": 0.00,  "atHi": 15,  "atLo": -10, "sigma": 5},
]

DEFAULT_ZONES = [
    {"id": "oxide", "name": "Oxide",      "aisc": 480, "capex": 0,  "rate_tpm": 1000, "plant_cap_tpm": 1000},
    {"id": "trans", "name": "Transition", "aisc": 750, "capex": 35, "rate_tpm": 2200, "plant_cap_tpm": 2083},
    {"id": "fresh", "name": "Fresh rock", "aisc": 980, "capex": 75, "rate_tpm": 3050, "plant_cap_tpm": 4167},
]

DEFAULT_PARAMS = {"hurdle": 15.0, "disc": 5.0, "horizon": 8, "royalty": 2.5}


SEED_SCENARIOS = [
    {
        "id": "base-2026-consensus",
        "name": "Base — 2026 consensus",
        "narrative": "Moderate China tightening; Section 301 tariff priced in.",
        "payload": {
            "anchor": 1300,
            "drivers": DEFAULT_DRIVERS,
            "zones": DEFAULT_ZONES,
            "params": DEFAULT_PARAMS,
            "active_scenario_id": "base",
        },
    },
    {
        "id": "bear-demand-disappoints",
        "name": "Bear — Demand disappoints, silicon accelerates",
        "narrative": "EV growth undershoots; silicon-anode ramps hit commercial scale early; China loosens.",
        "payload": {
            "anchor": 1300,
            "drivers": [
                {"id": "china",   "s": -0.30, "atHi": 30,  "atLo": -15, "sigma": 8},
                {"id": "demand",  "s": -0.60, "atHi": 18,  "atLo": -18, "sigma": 7},
                {"id": "supply",  "s": 0.10,  "atHi": -22, "atLo": 8,   "sigma": 6},
                {"id": "silicon", "s": 0.70,  "atHi": -16, "atLo": 0,   "sigma": 4},
                {"id": "tariff",  "s": 0.20,  "atHi": 14,  "atLo": -8,  "sigma": 5},
                {"id": "flake",   "s": -0.20, "atHi": 15,  "atLo": -10, "sigma": 5},
            ],
            "zones": DEFAULT_ZONES,
            "params": DEFAULT_PARAMS,
            "active_scenario_id": "base",
        },
    },
    {
        "id": "bull-balama-disruption",
        "name": "Bull — Balama disruption, ex-China scramble",
        "narrative": "Syrah's Balama offline; ex-China buyers scramble; supply.atLo widened for acute shock.",
        "payload": {
            "anchor": 1300,
            "drivers": [
                {"id": "china",   "s": 0.20,  "atHi": 30,  "atLo": -15, "sigma": 8},
                {"id": "demand",  "s": 0.20,  "atHi": 18,  "atLo": -18, "sigma": 7},
                {"id": "supply",  "s": -0.80, "atHi": -22, "atLo": 18,  "sigma": 12},
                {"id": "silicon", "s": -0.20, "atHi": -16, "atLo": 0,   "sigma": 4},
                {"id": "tariff",  "s": 0.40,  "atHi": 14,  "atLo": -8,  "sigma": 5},
                {"id": "flake",   "s": 0.10,  "atHi": 15,  "atLo": -10, "sigma": 5},
            ],
            "zones": DEFAULT_ZONES,
            "params": DEFAULT_PARAMS,
            "active_scenario_id": "base",
        },
    },
    {
        "id": "sts-internal-placeholder",
        "name": "STS Internal (placeholder)",
        "narrative": "Same market outlook as Base. Zone economics REPLACED with placeholder values — plug in real PFS data here.",
        "payload": {
            "anchor": 1300,
            "drivers": DEFAULT_DRIVERS,
            "zones": [
                {"id": "zoneA", "name": "Zone A · PLACEHOLDER", "aisc": 500,  "capex": 0,  "rate_tpm": 1000, "plant_cap_tpm": 1000},
                {"id": "zoneB", "name": "Zone B · PLACEHOLDER", "aisc": 780,  "capex": 40, "rate_tpm": 2000, "plant_cap_tpm": 2000},
                {"id": "zoneC", "name": "Zone C · PLACEHOLDER", "aisc": 1050, "capex": 90, "rate_tpm": 2800, "plant_cap_tpm": 4000},
            ],
            "params": DEFAULT_PARAMS,
            "active_scenario_id": "base",
        },
    },
]
