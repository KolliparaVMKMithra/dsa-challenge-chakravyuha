"""Test-only admission checks. Excluded from the application image."""
import os
import sys
import secrets
import tempfile
from pathlib import Path


_fixture_url = None


def require_clean_process():
    if not __debug__:
        raise RuntimeError("Run fixture checks without Python optimization")
    for key in ("APP_ENV", "ENVIRONMENT"):
        if os.getenv(key, "").strip().lower() not in ("", "test", "testing", "local", "development", "dev"):
            raise RuntimeError("Fixtures require a local test environment")
    if os.getenv("DATABASE_URL") or "backend.database" in sys.modules:
        raise RuntimeError("Run fixtures in a fresh process without DATABASE_URL")


def create_fixture(*, pg):
    """Only this runner can create its test target. Never accept a caller-supplied URL."""
    global _fixture_url
    require_clean_process()
    root = Path(tempfile.mkdtemp(prefix="chakra-"))
    url = "sqlite:///" + (root / "audit.sqlite").as_posix()
    if pg:
        from sqlalchemy import URL, create_engine
        target = URL.create("postgresql+psycopg2", username="audit", password=os.environ["TEST_PG_PASSWORD"],
                            host="127.0.0.1", port=55497, database="audit_" + secrets.token_hex(6))
        provisioner = create_engine(target.set(database="postgres"), isolation_level="AUTOCOMMIT")
        try:
            with provisioner.connect() as conn:
                conn.exec_driver_sql("CREATE DATABASE " + target.database)
        finally:
            provisioner.dispose()
        url = target.render_as_string(hide_password=False)
    for key in list(os.environ):
        if "WEBHOOK" in key or key == "RESET_TOKEN_SECRET":
            del os.environ[key]
    _fixture_url = url.replace("postgresql+psycopg2://", "postgresql://", 1)
    os.environ["DATABASE_URL"] = _fixture_url
    os.environ.update(JWT_SECRET_KEY=secrets.token_hex(32), RESET_TOKEN_SECRET=secrets.token_hex(32))
    return root


def require_fixture():
    if not _fixture_url or os.getenv("DATABASE_URL") != _fixture_url:
        raise RuntimeError("Use python -m backend.audit_checks in a clean test process")
