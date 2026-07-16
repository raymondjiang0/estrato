import os
from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from .models import Base

_engine = None
_SessionLocal = None


def get_engine():
    global _engine, _SessionLocal
    if _engine is None:
        url = os.environ.get("ESTRATO_DB", "sqlite:///./estrato.db")
        _engine = create_engine(url, connect_args={"check_same_thread": False} if "sqlite" in url else {})
        _SessionLocal = sessionmaker(bind=_engine, autoflush=False, autocommit=False)
    return _engine


def init_schema() -> None:
    Base.metadata.create_all(get_engine())


def get_session() -> Iterator[Session]:
    get_engine()
    session = _SessionLocal()
    try:
        yield session
    finally:
        session.close()
