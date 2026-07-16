from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import router
from .db import get_engine, init_schema, _SessionLocal
from . import db as _db
from .seed import seed_if_empty


def create_app() -> FastAPI:
    app = FastAPI(title="Estrato")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.on_event("startup")
    def _startup() -> None:
        _db.get_engine()
        init_schema()
        with _db._SessionLocal() as session:
            seed_if_empty(session)

    @app.get("/api/healthz")
    def healthz() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(router)
    return app


app = create_app()
