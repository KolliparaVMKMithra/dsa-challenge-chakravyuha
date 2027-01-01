# Production Recovery, Security & Deployment Report

**Date**: 2027-01-01  
**Target**: `https://chakravyuha-avv.tech` (`52.64.81.93`, AWS `ap-southeast-2`)  
**Deployed Commit**: `effef28` (upgraded from `46b639a`)  
**Status**: **Operational — All Services Healthy & Data Preserved**

---

## 1. Root Causes Identified

1. **Backend Crash Loop (`HTTP 502` on `/api/*`)**:
   - The EC2 host was at commit `46b639a` with only `NEXT_PUBLIC_API_URL` and `POWER_AUTOMATE_SIGNUP_WEBHOOK_URL` in `.env`.
   - `backend/auth.py` enforces `JWT_SECRET_KEY` (minimum 32 bytes) in production/Docker environments, causing `RuntimeError: Configure JWT_SECRET_KEY before starting the API` on every restart.
   - The updated `docker-compose.yml` on `main` (`effef28`) also requires `POSTGRES_PASSWORD`, `DATABASE_URL`, `JWT_SECRET_KEY`, and `RESET_TOKEN_SECRET`.
2. **Container Non-Root File Permissions**:
   - `backend/Dockerfile` runs as non-root user `club` and `frontend/Dockerfile` runs as `nextjs`. Files checked out under a restrictive `umask` (`077`) failed with `PermissionError` / `EACCES` inside the containers until `a+rX` permissions were restored on `backend/` and `frontend/`.
   - Added `chmod -R a+rX ./backend` in `backend/Dockerfile` on the fix branch to prevent recurrence.

---

## 2. Backup, S3 & Disaster Recovery Verification

- **IAM & S3 Bucket**: `lambdaweb-7e1e918ca9-ap-southeast-2` (`ap-southeast-2`, account `017800764338`) accessed via least-privilege EC2 instance role `ChakravyuhaEC2BackupRole`.
- **Verified Bucket Controls**:
  - Public Access Block: all 4 settings `true`
  - Bucket Versioning: `Enabled`
  - Default Encryption: `SSE-S3` (`AES256`)
- **Encrypted Backups Uploaded & Download-Verified**:
  - S3 Prefix: `s3://lambdaweb-7e1e918ca9-ap-southeast-2/backups/recovery-20270101T150256Z/`
  - `db.dump.enc` (`517,200` bytes, AES-256-CBC + PBKDF2 + SSE-S3) — decrypted SHA-256: `ea1ce794732af7c1e0f11fd2ebd1779f7af8c35638f015e485647c7dc3a22d2f`
  - `env.bak.enc` (`400` bytes, AES-256-CBC + PBKDF2 + SSE-S3) — decrypted SHA-256: `77d2426ed0ec7eca6ec13811f8d09c87f9f419ee78d0f98a855318ce121bb75e`
- **Isolated Restore Test**:
  - Restored `pg_dump -Fc` into a disposable `postgres:15-alpine` container (`chakra_restore_verify`) without touching production volume `dsa-challenge-chakravyuha_postgres_data`.
  - Verified counts: `students=1155` (`admins=18`), `attendance=561`, `submissions=225`, `problems=53`, `events=3`, `sih_teams=107`.
- **Rollback Procedure**:
  1. Preserve logs (`docker compose logs`) and stop rollout.
  2. Restore `.env` from `env.bak.enc` (`openssl enc -d -aes-256-cbc -pbkdf2`).
  3. Check out last known-good commit (`46b639a` or previous tag) without touching `dsa-challenge-chakravyuha_postgres_data` and rebuild `backend`/`frontend` with `docker compose up -d --no-deps --build`.
  4. Never run `docker compose down -v`.

---

## 3. Production Configuration & Security Verification

- **`.env` Permissions & Secrets**: Restricted to `chmod 600`. Preserved existing `POSTGRES_PASSWORD`, `DATABASE_URL`, `NEXT_PUBLIC_API_URL`, and `POWER_AUTOMATE_SIGNUP_WEBHOOK_URL`. Configured independent 32-byte random `JWT_SECRET_KEY` and `RESET_TOKEN_SECRET`. Kept `POWER_AUTOMATE_RESET_WEBHOOK_URL` unset (password recovery returns `HTTP 503`).
- **Nginx Hardening**: Added `/etc/nginx/conf.d/chakravyuha_limits.conf` (`club_api` 60r/s, `club_auth` 10r/s, `club_private` log format) and updated `/etc/nginx/sites-available/chakravyuha` (`127.0.0.1` upstreams, `client_max_body_size 2m`, `limit_req_status 429`) while preserving Certbot TLS. `nginx -t` passed.
- **EC2 Log Review**: `access.log` and `auth.log` showed only routine internet scanner probes (`/.env`, `/wp-admin`, `/api/actuator/`, invalid SSH users — all rejected/404) and `502`s during backend downtime.

---

## 4. Test & Verification Results

### Local Isolated Suite (`effef28`)
- `python scripts/check_layout.py`: **Passed**
- `python -m unittest discover -s backend`: **5/5 Passed**
- `python -m backend.audit_checks`: **Passed** (all 82 OpenAPI operations exercised)
- `python -m backend.audit_checks --compat`: **Passed** (`sqlite`)
- `frontend`: `npm ci` (**0 vulnerabilities**), `npm run lint` (**0 errors**, 37 warnings), `npm run typecheck` (**Passed**), `npm run build` (**Passed**)
- Playwright `npm run test:ui` (isolated API + standalone Next.js): **14/14 Passed** (`0` skipped, `0` failed)

### Live Production Verification (`https://chakravyuha-avv.tech`)
- Containers: `db` (`Up 8 weeks`), `backend` (`Up`, `healthy`), `frontend` (`Up`, `healthy`)
- `GET /api/health`: `200 OK`
- `GET /api/dsa/club-stats`: `200 OK` (`{"students":1137,"solves":225,"teams":107,"participants":642,...}`)
- `POST /api/auth/forgot-password/verify-email`: `503` (safely disabled)
- Public pages (`/`, `/dsa`, `/events`, `/admin/super`, `/admin/scan`, `/verify/...`, `/SIH%202026%20Guidelines.pdf`): `200 OK`
- Database counts preserved: `1,155` students, `561` attendance, `225` submissions, `53` problems.

---

## 5. Remaining Risks & Follow-Ups

- **Password Recovery**: Remains disabled (`HTTP 503`) until an approved `POWER_AUTOMATE_RESET_WEBHOOK_URL` is configured.
- **Credential Rotation**: Coordinate rotation of any historical default/seeded credentials or webhook URLs that existed prior to `a0eb01a` if not already rotated.
- **PostgreSQL Docker Parity**: Local `audit_checks` ran against SQLite; an isolated PostgreSQL 15 container run (`--postgres`) can be executed when Docker Desktop is running locally.
