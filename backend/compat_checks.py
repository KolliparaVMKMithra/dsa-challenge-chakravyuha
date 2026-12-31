"""Use python -m backend.audit_checks --compat [--postgres] on a fresh audit database."""
import os
import re
import secrets
from unittest.mock import patch

import bcrypt
from fastapi.testclient import TestClient
from sqlalchemy import event

from backend.fixture_guard import require_fixture

require_fixture()

from backend.auth import create_access_token
from backend.bootstrap_admin import provision
from backend.database import Base, engine, SessionLocal
from backend.main import app, startup_db_init
from backend.models import Event, Student, Problem
from backend.schemas import ScanAdminCreate


def check_compatibility():
    require_fixture()
    # This metadata is unchanged from 734673e. Build an installed schema before ASGI startup.
    with engine.begin() as conn:
        Event.__table__.create(conn)
    try:
        startup_db_init()
    except RuntimeError as exc:
        assert "missing students." in str(exc)
    else:
        raise AssertionError("Partial schema was accepted")
    with engine.begin() as conn:
        Base.metadata.create_all(conn, tables=[t for t in Base.metadata.sorted_tables if t is not Event.__table__],
                                 checkfirst=False)
    pw = secrets.token_hex(15)
    legacy = bcrypt.hashpw(pw.encode(), bcrypt.gensalt(prefix=b"2a")).decode()
    account = ScanAdminCreate(full_name="Synthetic Admin", college_email="ops@example.com",
                              roll_number="Ops.User", phone_number="1234567890", password=pw)
    with SessionLocal.begin() as db:
        assert not db.query(Student).count()
        provision(db, account)
        try:
            provision(db, account.model_copy(update={"college_email":"other@example.com", "roll_number":"other"}))
        except RuntimeError as exc:
            assert "already exists" in str(exc)
        else:
            raise AssertionError("second bootstrap accepted")
        for user, role in [("reader", None), ("scan", "attendance"), ("oldsuper", "super")]:
            db.add(Student(full_name="Legacy " + user, college_email=user+"@example.com",
                           roll_number=user if role else None, phone_number="1234567890", branch="CSE",
                           year=4, password_hash=legacy, qr_key=secrets.token_hex(16),
                           is_admin=bool(role), admin_role=role))
        db.add(Event(name="Smart India Hackathon 2026 Internal Hackathon", description="Historical", status="completed"))
    statements = []

    def observe(conn, cursor, statement, *args):
        statements.append(statement.strip().split()[0].upper())

    event.listen(engine, "before_cursor_execute", observe)
    try:
        startup_db_init()
        startup_db_init()
    finally:
        event.remove(engine, "before_cursor_execute", observe)
    assert statements and set(statements) <= {"SELECT", "PRAGMA"}, statements
    with SessionLocal() as db:
        assert db.query(Student).count() == 4 and db.query(Problem).count() == 0
        assert db.query(Event).one().status == "completed"
        assert db.query(Student).filter_by(password_hash=legacy).count() == 3
        uid = db.query(Student).filter_by(is_admin=False).one().id

    with TestClient(app) as client:
        def login(user, role, password=pw):
            r = client.post("/api/auth/login", json=dict(username=user, password=password))
            assert r.status_code == 200 and r.json()["user_type"] == role
            return {"Authorization": "Bearer " + r.json()["access_token"]}

        def me(headers):
            return client.get("/api/auth/me", headers=headers).status_code

        for name in ["ops.user", "OLDSUPER", "oldsuper@example.com"]:
            admin = login(name, "super_admin")
            assert me(admin) == 200
            assert client.get("/api/admin/events", headers=admin).status_code == 200
        scan = login("scan", "attendance_admin")
        assert me(scan) == 200 and client.get("/api/admin/events", headers=scan).status_code == 403
        assert client.get("/api/admin/attendance/today", headers=scan).status_code == 200
        email = "reader@example.com"
        old = login(email, "student")
        assert me(old) == 200
        assert me({"Authorization":"Bearer " + create_access_token({"sub":uid})}) == 401
        base = "/api/auth/forgot-password/"
        def request(address):
            return client.post(base+"verify-email", json={"email":address})

        key = "POWER_AUTOMATE_RESET_WEBHOOK_URL"
        for invalid in ("", "http://example.invalid", "https://", "https://example.invalid:bad"):
            with patch.dict(os.environ, {key:invalid}):
                assert request(email).status_code == 503
        url = "https://example.invalid/recover"
        with patch.dict(os.environ, {key:url}), patch("requests.post") as post:
            post.return_value.status_code = 202
            answer = request(email)
            assert answer.status_code == 200 and list(answer.json()) == ["message"]
            assert answer.json() == request("unknown@example.com").json() == request(email).json()
            post.assert_called_once()
            payload = post.call_args.kwargs["json"]
            post.assert_called_with(url, json=payload, timeout=10, allow_redirects=False)
            assert set(payload) == {"subject", "html_body", "email"} and payload["email"] == email
            token = re.search(r"<code>([^<]+)</code>", payload["html_body"])[1]
            assert token not in answer.text
            post.return_value.status_code = 503
            with patch("backend.routes.auth.logger.error") as error:
                assert request("scan@example.com").json() == answer.json()
                error.assert_called_once_with("Reset delivery rejected")
        new = secrets.token_hex(15)
        body = {"new_password":new, "reset_token":token}
        assert client.post(base+"reset", json=body).status_code == 200
        assert client.post(base+"reset", json=body).status_code == 400
        assert me(old) == 401 and me(admin) == me(scan) == 200
        assert client.post("/api/auth/login", json=dict(username=email, password=pw)).status_code == 401
        assert me(login(email, "student", new)) == 200
    print("Compatibility checks passed", engine.name)
