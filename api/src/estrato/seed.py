from sqlalchemy.orm import Session

from .models import Scenario
from .seed_data import SEED_SCENARIOS


def seed_if_empty(session: Session) -> int:
    if session.query(Scenario).count() > 0:
        return 0
    for entry in SEED_SCENARIOS:
        session.add(Scenario(
            id=entry["id"],
            name=entry["name"],
            narrative=entry["narrative"],
            payload=entry["payload"],
        ))
    session.commit()
    return len(SEED_SCENARIOS)


if __name__ == "__main__":
    from .db import get_engine, init_schema, _SessionLocal  # noqa
    from . import db as _db
    _db.get_engine()
    init_schema()
    with _db._SessionLocal() as session:
        inserted = seed_if_empty(session)
        print(f"Inserted {inserted} scenarios.")
