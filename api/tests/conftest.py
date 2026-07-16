import pytest
from fastapi.testclient import TestClient

from estrato.main import app


@pytest.fixture(scope="session", autouse=True)
def client_with_startup():
    """Trigger app startup/shutdown once per test session."""
    with TestClient(app):
        yield
