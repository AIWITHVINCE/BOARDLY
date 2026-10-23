from __future__ import annotations

import os
import secrets
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy.engine import make_url


@pytest.fixture(scope="function")
def client():
    database_url = os.environ.get("BOARDLY_TEST_DATABASE_URL")
    if not database_url:
        pytest.skip("Set BOARDLY_TEST_DATABASE_URL to a dedicated local PostgreSQL test database.")
    url = make_url(database_url)
    if not url.drivername.startswith("postgresql"):
        raise RuntimeError("Authentication tests require PostgreSQL.")
    if url.host not in {"localhost", "127.0.0.1", "::1"}:
        raise RuntimeError("Authentication tests only run against localhost.")
    if not url.database or "test" not in url.database.lower():
        raise RuntimeError("The test database name must contain 'test'.")

    os.environ["DATABASE_URL"] = database_url
    os.environ["BOARDLY_ENV"] = "development"
    os.environ.setdefault("BOARDLY_RATE_LIMIT_HMAC_KEY", secrets.token_hex(32))

    from app.core.settings import get_settings
    from app.db.session import get_engine, get_session_factory

    get_settings.cache_clear()
    get_engine.cache_clear()
    get_session_factory.cache_clear()

    backend_root = Path(__file__).resolve().parents[1]
    alembic_config = Config(str(backend_root / "alembic.ini"))
    command.upgrade(alembic_config, "head")

    from app.main import app

    with TestClient(app, base_url="http://testserver") as test_client:
        yield test_client

    get_session_factory.cache_clear()
    get_engine.cache_clear()


@pytest.fixture
def browser_origin() -> dict[str, str]:
    return {"Origin": "http://localhost:5173"}


@pytest.fixture
def database_session(client):
    from app.db.session import get_session_factory

    with get_session_factory()() as session:
        yield session
