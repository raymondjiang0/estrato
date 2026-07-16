import os
import tempfile

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from estrato import db as _db
from estrato.models import Base
from estrato.seed import seed_if_empty


@pytest.fixture(autouse=True)
def setup_test_db():
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = os.path.join(tmpdir, "test.db")
        os.environ["ESTRATO_DB"] = f"sqlite:///{db_path}"
        _db._engine = None
        _db._SessionLocal = None
        _db.get_engine()
        _db.init_schema()
        with _db._SessionLocal() as session:
            seed_if_empty(session)
        yield
        _db._engine = None
        _db._SessionLocal = None
        if "ESTRATO_DB" in os.environ:
            del os.environ["ESTRATO_DB"]
