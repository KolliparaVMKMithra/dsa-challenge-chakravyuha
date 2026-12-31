"""Run as python -m backend.audit_checks [--postgres] [--serve].

Never accepts a database URL. PostgreSQL requires a dedicated local cluster
on 55497 with user audit and TEST_PG_PASSWORD. Each run gets a new database.
Requires httpx for Starlette TestClient. No outbound requests allowed.
"""
import datetime
import io
import json
import os
from pathlib import Path
import re
import secrets
import sys
import tempfile
import runpy
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

import openpyxl
from fastapi.testclient import TestClient


def run():
    if not __debug__:
        raise RuntimeError("Run audit checks without Python optimization")
    pg = "--postgres" in sys.argv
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
    os.environ.update(DATABASE_URL=url.replace("postgresql+psycopg2://", "postgresql://", 1),
                      JWT_SECRET_KEY=secrets.token_hex(32), RESET_TOKEN_SECRET=secrets.token_hex(32))
    if "--compat" in sys.argv:
        from backend.compat_checks import check_compatibility
        check_compatibility()
        return
    from backend.main import app
    with TestClient(app) as client:
        check(client, app, root, password_seed=secrets.token_hex(10))


def check(client, app, root, password_seed):
    from backend.main import startup_db_init
    from backend.database import SessionLocal
    from backend.models import Student, Problem, Submission, SIHFeedback
    from backend.auth import get_password_hash, create_access_token, session_version
    from backend.routes import auth
    from backend.schemas import FeedbackCreate
    ops = app.openapi()["paths"]
    from backend import http_policy
    preflight = {"Origin": "https://untrusted.invalid", "Access-Control-Request-Method": "POST"}
    pre = client.options("/api/auth/login", headers=preflight)
    assert pre.status_code == 400 and "access-control-allow-origin" not in pre.headers
    marker = secrets.token_hex(16)
    with patch.object(http_policy.logger, "info") as log:
        malformed = client.post("/api/auth/login", json={"password": marker})
        assert malformed.status_code == 422 and marker not in malformed.text
        assert malformed.json()["detail"] == [
            {"loc": ["body", "username"], "type": "missing", "msg": "Field required"}
        ]
        invalid = client.post("/api/auth/login", json={"username": marker, "password": [marker]})
        assert invalid.status_code == 422 and marker not in invalid.text
        assert invalid.json()["detail"][0]["loc"] == ["body", "password"]
        assert malformed.headers["cache-control"] == "no-store"
        assert malformed.headers["x-content-type-options"] == "nosniff"
        assert marker not in str(log.call_args_list)
        assert malformed.headers["x-request-id"] in str(log.call_args_list)
    with patch.object(http_policy, "MAX_BODY", 16):
        assert client.post("/api/auth/login", json={"password": marker}).status_code == 413
    with patch.dict(os.environ, POWER_AUTOMATE_SIGNUP_WEBHOOK_URL="https://example.invalid"), patch(
        "requests.post"
    ) as mail:
        fixture = Student(full_name="Alex & <Sam>", college_email="fixture@example.com",
                          qr_key=secrets.token_hex(16))
        auth.trigger_power_automate_signup_webhook(fixture)
        sent = mail.call_args.kwargs
        assert sent["allow_redirects"] is False
        assert "Alex &amp; &lt;Sam&gt;" in sent["json"]["html_body"]
        assert sent["json"]["qr_image_url"].startswith("data:image/png;base64,")
    with patch.object(auth.login_quota, "limit", 1):
        body = {"username": "quota@example.com", "password": marker}
        assert client.post("/api/auth/login", json=body).status_code == 401
        body["username"] = body["username"].upper()
        limited = client.post("/api/auth/login", json=body)
        assert limited.status_code == 429 and int(limited.headers["retry-after"]) > 0
    results = {}
    tokens = {}
    def call(method, path, body=None, role="student", status=200):
        headers = {"Authorization": "Bearer " + tokens[role]} if role else {}
        r = client.request(method, "/api/" + path, json=body, headers=headers)
        key = next(k for k in ops if re.fullmatch(re.sub(r"{[^}]+}", "[^/]+", k), r.url.path))
        assert method.lower() in ops[key]
        results.setdefault(method+" "+key, set()).add(str(r.status_code))
        assert r.status_code == status, (method, key, r.status_code, status)
        if r.content.startswith(b"PK"):
            book = openpyxl.load_workbook(io.BytesIO(r.content))
            assert book.active.max_row > 0
            return book
        if r.content.startswith(b"\x89PNG"):
            return True
        return r.json()

    assert call("GET", "dsa/club-stats", role=None)["students"] == 0
    password = password_seed
    hashed = get_password_hash(password)
    with SessionLocal() as db:
        for i in range(108):
            role = {106: "attendance", 107: "super"}.get(i)
            db.add(Student(full_name=f"Fixture {i}", college_email=f"s{i}@example.com",
                           roll_number=f"AV{i}" if i else None, branch="CSE", year=2,
                           phone_number="1234567890", password_hash=hashed,
                           qr_key=secrets.token_hex(16), is_admin=bool(role), admin_role=role))
        db.commit()
        student = db.query(Student).filter_by(full_name="Fixture 0").one()
        version = session_version(student)
        student.is_admin, student.admin_role = True, "super"
        assert session_version(student) != version
        student.is_admin, student.admin_role = False, None
        uid = student.id
        qr = student.qr_key
        ids = [p.id for p in db.query(Problem).order_by(Problem.id).limit(3)]
        db.get(Problem, ids[2]).is_active = False
        for pid in ids[1:]:
            db.add(Submission(student_id=uid, problem_id=pid, solved=pid == ids[2], submission_link="historical"))
        peer = db.query(Student).filter_by(full_name="Fixture 1").one()
        peer.last_active_date = datetime.datetime.utcnow().date() - datetime.timedelta(days=5)
        peer.streak_count = 7
        db.commit()
        tokens["expired"] = create_access_token({"sub": uid, "version": session_version(student)},
                                                datetime.timedelta(minutes=-5))
    startup_db_init()
    for role, i in (("student", 0), ("attendance", 106), ("super", 107), ("peer", 1)):
        res = call("POST", "auth/login", {"username": f"s{i}@example.com", "password": password}, None)
        assert res["user_type"] == (role+"_admin" if i > 105 else "student")
        tokens[role] = res["access_token"]
    assert call("GET", "auth/me", role="peer")["streak_count"] == 0
    call("GET", "auth/me", role="expired", status=401)
    call("POST", "auth/login", {"username": "missing", "password": "invalid"}, None, 401)
    for key, methods in ops.items():
        path = re.sub(r"{[^}]+}", "1", key[5:])
        for method, meta in methods.items():
            if meta.get("security"):
                call(method.upper(), path, {}, None, 401)
                if path.startswith("admin/"):
                    call(method.upper(), path, {}, "student", 403)
                    if path not in ["admin/scan", "admin/attendance/today", "admin/attendance/export"]:
                        call(method.upper(), path, {}, "attendance", 403)

    user = dict(full_name="Audit Person", college_email="audit@example.com", phone_number="1234567890",
                branch="CSE", year=2, password=password)
    tokens["new"] = call("POST", "auth/signup", user, None)["access_token"]
    new_id = call("GET", "auth/me", role="new")["id"]
    call("POST", "auth/signup", user, None, 400)
    recover = "auth/forgot-password/"
    data = {"email": user["college_email"]}
    call("POST", recover+"verify-email", data, None, 503)
    sent = []
    with patch.dict(os.environ, POWER_AUTOMATE_RESET_WEBHOOK_URL="https://example.invalid"), patch.object(
            auth, "deliver_reset", side_effect=lambda url, email, code: sent.append(code)):
        response = call("POST", recover+"verify-email", data, None)
        assert response == call("POST", recover+"verify-email", {"email":"unknown@example.com"}, None)
        assert len(sent) == 1 and "reset_token" not in response
    reset = {"reset_token":sent[0], "new_password":secrets.token_hex(12)}
    import jwt
    expired = jwt.encode({"sub": new_id, "aud": "recovery", "version":"unused",
                          "email": data["email"], "exp": 1}, auth._RESET_KEY, algorithm=auth.ALGORITHM)
    call("POST", recover+"reset", dict(reset, reset_token=expired), None, 400)
    tokens["recovery"] = sent[0]
    call("GET", "auth/me", role="recovery", status=401)
    with ThreadPoolExecutor(2) as pool:
        outcomes = list(pool.map(lambda _: client.post("/api/"+recover+"reset", json=reset).status_code, range(2)))
    assert sorted(outcomes) == [200, 400]
    results["POST /api/"+recover+"reset"].update(map(str, outcomes))
    call("POST", recover+"reset", reset, None, 400)
    call("GET", "auth/me", role="new", status=401)
    call("POST", "auth/login", {"username":data["email"], "password":reset["new_password"]}, None)
    call("DELETE", "admin/students/"+new_id, role="super")
    call("GET", "admin/students/"+new_id+"/detail", role="super", status=404)

    def admin(method, path, body=None, status=200):
        return call(method, "admin/"+path, body, "super", status)
    for role in ["scan-admins", "super-admins"]:
        extra = admin("POST", role, dict(user, roll_number="auditextra"))
        tokens["extra"] = call("POST", "auth/login", {"username":"auditextra", "password":password}, None)["access_token"]
        assert call("GET", "auth/me", role="extra")["is_admin"]
        admin("DELETE", role+"/"+extra["id"])
        assert extra["id"] not in [u["id"] for u in admin("GET", role)]
    problem = dict(topic="Audit", title="Audit", difficulty="Easy", leetcode_link="https://leetcode.com/problems/audit/")
    pid = admin("POST", "problems", problem)["id"]
    assert admin("PUT", f"problems/{pid}", dict(problem, title="Edited"))["title"] == "Edited"
    admin("DELETE", f"problems/{pid}")
    sheet = call("GET", "dsa/sheet")
    assert sum(t["solved_count"] for t in sheet) == 0
    assert all(p["id"] not in [ids[2], pid] for t in sheet for p in t["problems"])
    assert call("GET", "dsa/dashboard-stats")["solved_count"] == 0
    call("GET", "dsa/certificate", role="peer", status=400)
    call("GET", "dsa/verify/"+uid, role=None)
    call("POST", "dsa/submit", {}, status=422)
    link = next(p["leetcode_link"] for t in sheet for p in t["problems"] if p["id"] == ids[1])
    payload = {"problem_id":ids[1], "submission_link":link.rstrip("/")+"/submissions/123/"}
    call("POST", "dsa/submit", payload, "super", 403)
    for _ in range(2):
        assert call("POST", "dsa/submit", payload)["solved"]
    with ThreadPoolExecutor(2) as pool:
        writes = list(pool.map(lambda _: call("POST","dsa/submit",payload), range(2)))
    assert writes[0]["id"] == writes[1]["id"]
    assert call("GET", "dsa/dashboard-stats")["solved_count"] == 1
    public = call("GET", "dsa/leaderboard", role=None)
    assert public[0]["solved_count"] == 1
    scores = {"rank", "solved_count", "streak"}
    private = {"id", "full_name", "roll_number", "branch", "year", "last_submission_time"}
    assert all(set(row) == scores | private and all(row[key] is None for key in private)
               for row in public)
    call("GET", "dsa/leaderboard", role="expired", status=401)
    peer_board = call("GET", "dsa/leaderboard", role="peer")
    assert set(peer_board[0]) == set(public[0]) and peer_board[0]["id"] == uid
    assert [row["roll_number"] for row in peer_board if row["roll_number"]] == ["AV1"]
    assert call("GET", "dsa/leaderboard", role="super")[1]["roll_number"]
    detail = call("GET", f"dsa/students/{uid}/detail", role="peer")
    assert detail["student"]["roll_number"] is None and detail["submissions"][0]["date"] is None
    assert call("GET", "dsa/club-stats", role=None)["solves"] == 1
    assert admin("GET", "students?search=s0%40example.com")[0]["solved"] == 1
    call("PUT", "dsa/profile", dict(user, college_email="s0@example.com", year=3))
    assert call("GET", "dsa/profile")["year"] == 3
    contest = admin("POST","codechef/contest", {"week_number":1, "contest_link":"https://www.codechef.com/",
                     "deadline": (datetime.datetime.utcnow()+datetime.timedelta(days=1)).isoformat()+"Z"})
    call("POST", "dsa/codechef/submit", {"contest_id":contest["id"], "submission_proof":"https://example.com/proof"})
    assert call("GET", "dsa/codechef")["participation"]["status"] == "attended"
    event = admin("POST","events", {"name":"Audit", "description":"Audit event"})
    ep = "events/"+str(event["id"])
    call("POST","dsa/"+ep+"/register")
    call("POST","dsa/"+ep+"/register", status=400)
    for session in ["forenoon", "afternoon", "event_"+str(event["id"])]:
        badge = {"qr_key":qr, "session":session}
        if "--postgres" in sys.argv:
            def scan(_):
                return client.post("/api/admin/scan", json=badge, headers={
                    "Authorization": "Bearer " + tokens["attendance"]}).status_code
            with ThreadPoolExecutor(2) as pool:
                assert sorted(pool.map(scan, range(2))) == [200, 400]
            results["POST /api/admin/scan"].add("200")
        else:
            call("POST","admin/scan", badge, "attendance")
        call("POST","admin/scan", badge, "attendance", 400)
        assert len(call("GET","admin/attendance/today?session="+session, role="attendance")) == 1
    report = admin("GET","reports/dashboard")
    assert report["total_students"] == 106 and report["attendance_trend"][-1]["present"] == 1
    assert report["leaderboard"][0]["solved"] == 1
    assert report["attendance_trend"][0]["absent"] == 0
    assert len(admin("GET",f"students/{uid}/detail")["submissions"]) == 1
    assert call("GET","auth/me")["streak_count"] == 1
    assert call("GET","dsa/dashboard-stats")["codechef_history"] == [{"week":1,"status":"attended"}]
    admin("POST","bulk-email", {"subject":"test","body":"test"}, 503)
    admin("POST","bulk-email", {"subject":"test","body":"test","filter_type":"custom"}, 400)
    admin("POST","scan", {"qr_key":qr, "session":"invalid"}, 400)
    call("PUT","dsa/profile",dict(user,year=10),status=422)
    assert admin("GET",ep+"/registrations")["students"][0]["attended"]
    assert call("GET","dsa/profile")["registered_events"][0]["id"] == event["id"]
    call("POST","dsa/codechef/submit", {"contest_id": contest["id"],"submission_proof":"invalid"},status=400)
    # Validate both surveys once the participant has joined a team.
    people = [dict(full_name=f"Fixture {i}", college_email=f"s{i}@example.com", personal_email=f"p{i}@example.com",
                   phone_number="1234567890", study_year=2, branch="CSE", roll_number=f"AV{i}", gender="Woman")
              for i in range(6)]
    team = dict(team_name="Local Audit", leader=people[0], members=people[1:], room_number="A1")
    admin("GET","attendance/export?start_date=2026-08-01&end_date=2026-01-01",status=400)
    admin("GET","sih/ps-list?limit=0",status=422)
    call("GET","dsa/events/sih/ps-list?page=0",status=422)
    call("GET","dsa/verify/missing",role=None,status=404)
    call("POST","dsa/sih/feedback",{},status=403)
    call("POST","dsa/events/sih/register",team,status=400)
    with patch("backend.routes.dsa.sih_now", return_value=datetime.datetime(2026,8,15)):
        call("POST","dsa/events/sih/register",team)
        call("POST","dsa/events/sih/register",team,status=400)
        member_team = call("GET","dsa/events/sih/my-team",role="peer")
        assert not member_team["is_leader"] and len(member_team["members"]) == 5
        admin("DELETE", "sih/teams/"+str(member_team["team_id"]))
    assert call("GET","dsa/club-stats",role=None)["participants"] == 0
    admin("POST","sih/teams", team)
    for path, fields in [("feedback", FeedbackCreate.model_fields),
                         ("sih/feedback", [c.name for c in SIHFeedback.__table__.columns if c.name.startswith("q")])]:
        data = {k:4 if k.split("_")[0] in (["q1","q6","q9","q10","q12"] if path=="feedback"
                else ["q1","q2","q3","q7"]) else "Good" for k in fields}
        for status in [200,400]:
            call("POST","dsa/"+path, data, status=status)
        assert call("GET","dsa/"+path+"/status")["submitted"]
    assert admin("GET","sih/analytics")["total_students"] == 6
    room_file = root/"rooms.xlsx"
    book = openpyxl.Workbook()
    book.active["A5"], book.active["C5"] = "B2", team["team_name"]
    book.save(room_file)
    with patch.dict(os.environ, SIH_ROOMS_WORKBOOK=str(room_file)):
        runpy.run_module("backend.seed_room_allocation")
    assert call("GET","dsa/events/sih/my-team")["room_number"] == "B2"
    admin("DELETE","students/"+uid,status=409)
    tid = admin("GET","sih/teams")[0]["id"]
    tp = f"sih/teams/{tid}"
    call("PUT","dsa/events/sih/my-team",team,"peer",403)
    call("PUT","dsa/events/sih/my-team",team)
    admin("PUT",tp,team)
    ps = call("GET","dsa/events/sih/ps-list?limit=1&page=2")["items"][0]
    choice = {"problem_statement_id":ps["id"]}
    call("POST","dsa/events/sih/ps-select",choice,status=400)
    with patch("backend.routes.dsa.sih_now", return_value=datetime.datetime(2026,8,21)):
        call("POST","dsa/events/sih/ps-select",choice,"peer",403)
        call("POST","dsa/events/sih/ps-select",choice)
        call("POST","dsa/events/sih/ps-select",choice,status=400)
    admin("PUT",tp+"/ps",choice)
    assert call("GET","dsa/events/sih/my-ps")["selection"]["ps_number"] == ps["ps_number"]
    marks = {f"j{i}_{k}":7 for i in [1,2] for k in ["problem_understanding","innovation","technical_feasibility","scalability_impact","presentation_qa"]}
    admin("POST","sih/marks",dict(marks, team_id=tid, j1_innovation=11),400)
    admin("POST","sih/marks",dict(marks, team_id=tid))
    assert admin("GET","sih/marks")[0]["raw_total"] == 70
    admin("POST","sih/send-participation-email", {}, 503)
    with patch.dict(os.environ, POWER_AUTOMATE_WEBHOOK_URL="https://example.invalid",
                    POWER_AUTOMATE_SIH_WEBHOOK_URL="https://example.invalid"), patch("requests.post") as post:
        post.return_value.status_code = 202
        group = {"subject":"Audit", "body":"Test", "filter_type":"custom", "student_ids":[uid]}
        assert admin("POST","bulk-email",group)["recipient_count"] == 1
        assert post.call_args.kwargs["json"]["emails"] == ["s0@example.com"]
        selected = {"emails":["s0@example.com"]}
        assert admin("POST","sih/send-participation-email", selected)["sent_count"] == 1
        post.return_value.status_code = 500
        admin("POST","bulk-email",group,502)
        assert not admin("POST","sih/send-participation-email",selected)["success"]
    rows = admin("GET","students/export?search=s0%40example.com").active
    assert rows.max_row == 4 and [rows.cell(4,i).value for i in range(8,12)] == [1,1,1,sum(t["total_count"] for t in sheet)]

    for key, methods in ops.items():
        if "get" in methods:
            path = key[5:].format(student_id=uid, event_id=event["id"], team_id=tid)
            call("GET", path, role="super" if path.startswith("admin/") else "student")
    admin("DELETE",tp+"/ps")
    admin("DELETE",f"sih/marks/{tid}")
    admin("DELETE",f"sih/marks/{tid}", status=404)
    assert not admin("GET","sih/marks")
    admin("DELETE",tp)
    admin("DELETE",ep)
    assert not admin("GET","sih/teams")
    assert not any(e["id"] == event["id"] for e in admin("GET","events"))
    assert len(results) == sum(map(len, ops.values()))
    print(json.dumps({k: sorted(v) for k,v in results.items()}, sort_keys=True), flush=True)
    if "--serve" in sys.argv:
        import uvicorn
        Path(".qa").mkdir(exist_ok=True)
        admin("POST", "sih/teams", team)
        Path(os.environ.get("AUDIT_BROWSER_FILE", ".qa/browser.json")).write_text(json.dumps(dict(tokens, uid=uid)))
        uvicorn.run(app, host="127.0.0.1", port=4812)


if __name__ == "__main__":
    with patch("requests.sessions.Session.request", side_effect=AssertionError("Outbound mail disabled")):
        run()
