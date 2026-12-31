# Verify a change locally

Use synthetic accounts and a fresh shell with the [development dependencies](../README.md#run-locally) installed. Run Python from the repository root. The fixture runner refuses an existing `DATABASE_URL` or an imported application database. Use a separate test process and keep production settings out of it. The runner creates its own database and credentials.

## Backend

```powershell
python scripts/check_layout.py
python -m unittest discover -s backend
python -m backend.audit_checks
python -m backend.audit_checks --compat
```

The API runner creates disposable SQLite databases and blocks outbound mail. It compares exercised operations with OpenAPI. The compatibility run checks startup against an installed schema and verifies legacy sign-in. Run the commands in separate processes with Python assertions enabled.

For PostgreSQL, provision a disposable loopback cluster on port 55497. Give a test-only role named `audit` permission to create databases. Supply `TEST_PG_PASSWORD` privately. Use version 15 for Compose parity.

```powershell
python -m backend.audit_checks --postgres
python -m backend.audit_checks --postgres --compat
```

Retire only the test cluster after the run. Never give the deployed application the test role.

## Browser

Use a fresh local shell for each server. Run these commands from the root. The fixture file contains temporary bearer credentials. Keep it out of Git and screenshots.

**Terminal 1** starts the API and creates the browser fixtures.

```powershell
$env:CORS_ORIGINS = "http://127.0.0.1:4319"
$env:AUDIT_BROWSER_FILE = Join-Path $PWD ".qa/browser-local.json"
python -m backend.audit_checks --serve
```

**Terminal 2** builds the UI against the loopback API. Copy both static directories into the fresh standalone tree.

```powershell
Set-Location frontend
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:4812"
npm ci
npm run build
npm run typecheck
npm run lint
Copy-Item public .next/standalone/public -Recurse -Force
Copy-Item .next/static .next/standalone/.next/static -Recurse -Force
$env:HOSTNAME = "127.0.0.1"
$env:PORT = "4319"
node .next/standalone/server.js
```

**Terminal 3** runs the suite using installed Google Chrome.

```powershell
$fixture = Get-Content .qa/browser-local.json -Raw | ConvertFrom-Json
$env:TEST_STUDENT = $fixture.student
$env:TEST_SUPER_ADMIN = $fixture.super
$env:TEST_ISOLATED = "1"
$env:TEST_PORT = "4319"
$env:TEST_BROWSER = "chrome"
Set-Location frontend
npm run test:ui
```

Check the skipped count. Missing fixture variables can skip signed-in scenarios. The suite covers signup, profile edits, submissions, role navigation, themes, reduced motion and old and new SIH download links. Check both desktop and phone widths after interface changes.

Stop both servers, close the fixture shell and remove only your temporary credential file. Keep logs and screenshots private. Camera hardware and provider delivery require a separate authorized test environment.
