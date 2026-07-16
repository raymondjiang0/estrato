import os

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from estrato.models import Base, Scenario
from estrato.seed import seed_if_empty


@pytest.fixture
def session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)
    yield Session()


def test_seed_populates_empty_db(session):
    inserted = seed_if_empty(session)
    assert inserted == 4
    assert session.query(Scenario).count() == 4


def test_seed_is_idempotent(session):
    seed_if_empty(session)
    inserted_again = seed_if_empty(session)
    assert inserted_again == 0
    assert session.query(Scenario).count() == 4


def test_seed_preserves_names(session):
    seed_if_empty(session)
    names = {s.name for s in session.query(Scenario).all()}
    assert "Base — 2026 consensus" in names
    assert "STS Internal (placeholder)" in names
