from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import router
from . import db as _db
from .db import init_schema
from .seed import seed_if_empty


@asynccontextmanager
async def lifespan(app: FastAPI):
    _db.get_engine()
    init_schema()
    with _db._SessionLocal() as session:
        seed_if_empty(session)
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Estrato", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/healthz")
    def healthz() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(router)
    return app


app = create_app()
