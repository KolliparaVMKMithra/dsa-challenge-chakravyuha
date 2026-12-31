"""Check fixture barriers in fresh processes without loading a real database."""
import os
from pathlib import Path
import secrets
import subprocess
import sys
import tempfile
from unittest import TestCase


ROOT = Path(__file__).resolve().parents[1]


class FixtureIsolationTest(TestCase):
    def refused(self, module, reason, *args, **settings):
        env = {k: v for k, v in os.environ.items()
               if k not in {"APP_ENV", "ENVIRONMENT", "DATABASE_URL", "JWT_SECRET_KEY",
                            "RESET_TOKEN_SECRET", "TEST_PG_PASSWORD", "PYTHONPATH"}
               and "WEBHOOK" not in k}
        result = subprocess.run([sys.executable, "-m", module, *args], cwd=ROOT,
                                env={**env, **settings}, capture_output=True, timeout=45)
        self.assertNotEqual(result.returncode, 0)
        self.assertTrue(reason.encode() in result.stderr, "Expected refusal was not observed")

    def test_production_modes_rejected_before_provisioning(self):
        for mode in ("--postgres", "--serve", "--compat"):
            with self.subTest(mode=mode):
                self.refused("backend.audit_checks", "local test environment", mode,
                             APP_ENV="production")

    def test_installed_database_and_unbound_compatibility_checks_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / "untouched.sqlite"
            url = "sqlite:///" + target.as_posix()
            self.refused("backend.audit_checks", "without DATABASE_URL", DATABASE_URL=url)
            self.refused("backend.compat_checks", "clean test process", DATABASE_URL=url)
            self.assertFalse(target.exists())

    def test_required_production_keys(self):
        settings = {"APP_ENV": "production", "DATABASE_URL": "sqlite:///:memory:"}
        self.refused("backend.auth", "Configure JWT_SECRET_KEY", **settings)
        self.refused("backend.auth", "at least 32 bytes", JWT_SECRET_KEY=secrets.token_hex(8),
                     **settings)
        key = secrets.token_hex(32)
        self.refused("backend.routes.auth", "independent RESET_TOKEN_SECRET",
                     JWT_SECRET_KEY=key, RESET_TOKEN_SECRET=key, **settings)

    def test_docker_build_excludes_fixture_modules(self):
        ignored = (ROOT / "backend/.dockerignore").read_text().splitlines()
        for file in ("fixture_guard.py", "audit_checks.py", "compat_checks.py",
                     "verify_api.py", "test_*.py", "requirements-test.txt"):
            self.assertIn(file, ignored)
        self.assertIn("tests/", (ROOT / "frontend/.dockerignore").read_text().splitlines())
