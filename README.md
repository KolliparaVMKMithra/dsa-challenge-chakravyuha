<p align="center">
  <img src="frontend/public/brand/horizontal.webp" width="360" alt="Chakravyuha Club">
</p>

# Chakravyuha Club

Students at Amrita Amaravati use Chakravyuha to practise data structures and algorithms, track progress and take part in club events. Organizers use the same application to register teams, record attendance and issue certificates.

[Run locally](#run-locally) · [API reference](docs/api.md) · [Testing](docs/testing.md) · [Deployment](docs/deployment/README.md) · [Contributing](CONTRIBUTING.md)

| Dark theme | Light theme |
| --- | --- |
| ![Chakravyuha home page in dark mode](docs/modernization/screens/chakra-dark.jpg) | ![Chakravyuha home page in light mode](docs/modernization/screens/chakra-light.jpg) |

[Mobile preview](docs/modernization/screens/chakra-light-mobile.jpg) · [Problem sheet](docs/modernization/screens/dark-dsa.jpg)

## What you can do

| Workspace | Features |
| --- | --- |
| Public site | Browse the club gallery, team, campus guide and aggregate statistics. Check a certificate with its verification link. |
| Student account | Register, sign in, recover access by email, edit a profile and download a personal QR code. |
| Challenges | Filter problems by topic, submit solution links, record CodeChef participation and compare progress on the leaderboard. |
| Events | Register for events, manage SIH teams, select problem statements, view room assignments and submit feedback. |
| Attendance | Scan QR codes, confirm check-ins with audio feedback and review attendance by session or event. |
| Super administration | Manage students, scanner accounts, challenges, contests and events. Review feedback, SIH judging and shortlists. Send email and export reports. |

## Architecture

```mermaid
flowchart LR
  Web[Browser] --> Edge[Nginx]
  Edge -->|pages and assets| Next[Next.js]
  Edge -->|/api/| API[FastAPI]
  API --> ORM[SQLAlchemy]
  ORM --> DB[(PostgreSQL or local SQLite)]
  API -->|configured email| Mail[Power Automate]
```

The Next.js App Router renders the React interface. TypeScript clients send bearer tokens to FastAPI. The backend checks permissions, persists records and generates QR images, certificates and spreadsheets. Development can run directly on loopback without Nginx.

## Run locally

Use Python 3.12, Node.js 24 and npm. Start from the repository root in a fresh PowerShell session without production settings. Reserve `.qa/local.sqlite` for development. A new database initializes the problem and event catalog on first startup.

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -r backend/requirements-test.txt -c backend/constraints-py312.txt
New-Item -ItemType Directory -Force .qa | Out-Null
$env:DATABASE_URL = "sqlite:///" + (Join-Path $PWD ".qa/local.sqlite").Replace("\", "/")
.venv/Scripts/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In a second terminal, start the frontend from the repository root.

```powershell
Set-Location frontend
npm ci
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000"
npm run dev
```

Open [the portal](http://localhost:3000) and [local API docs](http://127.0.0.1:8000/docs). Check [API health](http://127.0.0.1:8000/api/health) if the dashboard cannot connect. Use synthetic accounts. SQLite uses an ephemeral signing key when none is configured, so restarting can require a fresh login. Email recovery requires separate settings.

## Test and deploy

Run `python -m unittest discover -s backend`, `python -m backend.audit_checks` and `python -m backend.audit_checks --compat` with the virtual environment active. In `frontend/`, run `npm run build`, `npm run typecheck` and `npm run lint`. Follow the [browser and PostgreSQL test guide](docs/testing.md) for isolated end-to-end checks.

The [deployment guide](docs/deployment/README.md) covers environment settings, standalone builds, Nginx and the manual production workflow. A local build never requests a deployment.

## Repository guide

| Path | Contents |
| --- | --- |
| [frontend](frontend/README.md) | Pages, components, browser client, public files and Playwright tests |
| [backend](backend) | API routes, permissions, models, certificate assets, seed data and isolated checks |
| [assets](assets/README.md) | Source media, certificate example and original event materials |
| [scripts](scripts/README.md) | Maintainer utilities and operator entry points |
| [infrastructure/nginx](infrastructure/nginx) | Reverse proxy configuration |
| [docs](docs/README.md) | API, testing, operations and historical modernization reports |

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. Follow [SECURITY.md](SECURITY.md) for private reports.
