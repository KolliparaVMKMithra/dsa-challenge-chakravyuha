# Repository Audit

Historical snapshot. Paths for relocated files follow the current [repository guide](../../README.md#repository-guide).

Baseline 38d702d on main. Organization fork of KolliparaVMKMithra/dsa-challenge-chakravyuha, only origin configured. Recent changes added a team lead, main-only EC2 deployment, SIH feedback, email and judging exports. Preserve all. No app middleware or test runner found. scratch is operational code and was not run.

Next 14 App Router, React 18 client hooks, Tailwind 3, Lucide. Root layout provides Header and footer. Home owns separate navigation, auth and team state. API base NEXT_PUBLIC_API_URL defaults to localhost port 8000. Local storage token, user_type, name and theme, auth-change event, role redirects. Frontend route guards supplement server dependencies. No standalone editor or execution service.

FastAPI mounts auth, dsa and admin. Pydantic validation, JWT and password helpers, SQLAlchemy session dependency. Startup initializes schema, syncs seeded problems, roles, events and SIH workbook. Never point tests at a shared database. Docker Compose uses PostgreSQL, local fallback SQLite. Nginx and GitHub Actions target EC2, standalone Next output. No linked isolated Vercel API. External dependencies include mail/webhooks, camera, Excel and Pillow QR/certificate generation.

Models: Student, Problem, Submission, Attendance, CodeChefContest, CodeChefParticipation, Feedback, Event, EventRegistration, SIHTeam, SIHTeamMember, SIHProblemStatement, SIHPSSelection, SIHJudgingScore, SIHFeedback

Environment keys read by Python: DATABASE_URL, JWT_SECRET_KEY, POWER_AUTOMATE_EVENT_WEBHOOK_URL, POWER_AUTOMATE_SIGNUP_WEBHOOK_URL, POWER_AUTOMATE_SIH_WEBHOOK_URL, POWER_AUTOMATE_WEBHOOK_URL, RESET_TOKEN_SECRET

## Tracked source and configuration

- .github/workflows/deploy.yml
- docs/deployment/archive/aws-production-deployment-guide.md
- README.md
- docs/deployment/archive/aws-deployment-manual.md
- backend/Dockerfile
- backend/auth.py
- backend/database.py
- backend/main.py
- backend/models.py
- backend/routes/__init__.py
- backend/routes/admin.py
- backend/routes/auth.py
- backend/routes/dsa.py
- backend/schemas.py
- backend/seed_ps.py
- backend/seed_room_allocation.py
- backend/verify_api.py
- infrastructure/nginx/chakravyuha_nginx.conf
- docker-compose.yml
- frontend/.eslintrc.json
- frontend/Dockerfile
- frontend/README.md
- frontend/next.config.mjs
- frontend/package-lock.json
- frontend/package.json
- frontend/postcss.config.mjs
- frontend/src/app/admin/scan/page.tsx
- frontend/src/app/admin/super/page.tsx
- frontend/src/app/campus-guide/page.tsx
- frontend/src/app/dashboard/page.tsx
- frontend/src/app/dsa/page.tsx
- frontend/src/app/events/page.tsx
- frontend/src/app/events/sih-dashboard/page.tsx
- frontend/src/app/feedback/page.tsx
- frontend/src/app/globals.css
- frontend/src/app/layout.tsx
- frontend/src/app/page.tsx
- frontend/src/app/profile/page.tsx
- frontend/src/app/signup/page.tsx
- frontend/src/app/verify/[id]/page.tsx
- frontend/src/components/Header.tsx
- frontend/src/utils/api.ts
- frontend/tailwind.config.ts
- frontend/tsconfig.json
- scripts/check_students.py (replacement utility)
