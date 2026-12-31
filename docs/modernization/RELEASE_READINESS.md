# Staging and release decision

30 December 2026 · **Hold merge** · feature/complete-ui-ux-modernization-v2

Local tests used synthetic data only. No deployment, production access, database migration or real email occurred. See [test evidence](TESTING_REPORT.md) and [remaining release gates](KNOWN_ISSUES.md).

## Configuration review by commit

| Commit | Operator impact |
| --- | --- |
| a0eb01a | Explicit database and signing configuration, one fresh login, recovery delivery, rotation of historic credentials and independent administrator provisioning. |
| 8cc5056 | Test-only httpx dependency in backend/requirements-test.txt. Check the active problem set, historical solves and attendance totals against an approved fixture. |
| 18d95d0 | Release the matching API and web client together. Confirm the public API origin and proxy paths before building. |
| 5a7b917 | Check SIH email routing, roster and export permissions. Supply an approved allocation workbook only when running the optional room importer. |
| a0ad379 | Browser regression tests only. Use a disposable dataset and no real webhooks. |
| d8eb29a | Audit documentation only. |

The six commits leave tracked models, runtime dependency manifests, Dockerfiles, Compose and deployment workflow unchanged. The follow-up removes automatic database creation and on-start schema repairs. The isolated PostgreSQL test command alone provisions a randomly named test database. No production configuration file was edited.

## Required before merge

1. **Fix deployment secret injection in the authorized deployment environment.** The checked-in Compose backend forwards DATABASE_URL and POWER_AUTOMATE_SIGNUP_WEBHOOK_URL but omits JWT_SECRET_KEY. Docker startup fails without it. Merely populating a host .env does not forward absent keys. Verify presence inside the staged service without printing values. Replace historical defaults, rotate exposed credentials and signing material, and review CI logs and backup access. A push to main can trigger deployment.
2. **Provision PostgreSQL explicitly.** Set DATABASE_URL to the intended database and schema with a dedicated role. Check POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB against actual provisioned credentials if using Compose. Do not rely on changing environment variables to update an existing volume. The app no longer needs CREATEDB. Use a restricted runtime role with schema usage, table DML and sequence access after installation. Confirm the search path before startup. Run both PostgreSQL suites below against the target major version with the ordinary driver.
3. **Configure authentication.** Inject a stable high-entropy JWT_SECRET_KEY and separate RESET_TOKEN_SECRET from a secret manager, consistent across all workers. Use independent random values of at least 32 bytes. Recovery falls back to the signing key when unset. Old tokens lacking a credential version require a fresh login. Password changes invalidate earlier sessions for that account. Logout only clears browser state. Confirm forced reauthentication, HTTPS, trusted origins and shared rate limiting at the gateway.
4. **Verify email end to end.** Set POWER_AUTOMATE_RESET_WEBHOOK_URL to a private HTTPS endpoint accepting a JSON POST with email, subject and html_body strings. Deliver HTML containing the code only to that recipient. Prevent logging of signed URLs, message bodies and codes. The request uses a 10-second timeout and disables redirects. An absent or malformed destination can return 503. A valid request returns a generic acknowledgement before delivery. Provider errors are logged, with no automatic retry. Monitor failures and verify delivery, expiry after 15 minutes, replay rejection and an outage using authorized staging inboxes. Throttling is per process for 60 seconds per address.
5. **Check other services.** Signup uses POWER_AUTOMATE_SIGNUP_WEBHOOK_URL. Event handlers prefer that URL then POWER_AUTOMATE_EVENT_WEBHOOK_URL. Bulk mail uses POWER_AUTOMATE_WEBHOOK_URL. SIH participation prefers POWER_AUTOMATE_SIH_WEBHOOK_URL then signup, event and general endpoints in order. Verify each enabled workflow and recipient isolation. SIH_ROOMS_WORKBOOK is an optional local file path for explicit room imports. The bundled backend/data/sih-2026/problem-statements.xlsx must be present for initial seeding.
6. **Build with the correct public origin.** NEXT_PUBLIC_API_URL is baked into the web build. Set the approved HTTPS base without trailing slash or duplicated /api. Check proxy routing to /api, TLS, CORS and authenticated browser requests. The localhost fallback is for development only. Test the actual container images and standalone frontend entrypoint before promotion.

## Schema and administrator runbook

No new migration is indicated for a schema matching 734673e. Compare authorized schema-only metadata with backend/models.py including types, indexes, constraints, sequences and grants. The startup check covers mapped columns, nullable students.roll_number and TEXT sih_problem_statements.description. Confirm event_registrations.attended, attended_at and attendance_marked_by plus sih_teams.room_number. Review case-insensitive duplicates, legacy administrator identities and email ownership separately. Missing columns or incompatible checked types halt startup. Obtain a separate reviewed migration and rollback plan for any drift. Never use app startup or the room importer as a migration tool.

For an existing installation, confirm the target schema is visible to the runtime role, test an approved operator login, verify super and attendance permissions and rotate any historical default credentials. Existing rows are retained, including previously seeded accounts. Revoke obsolete privileges through an authorized process. Do not bootstrap over an existing installation or trust legacy placeholder inboxes.

For a new installation only, use a private operator terminal with public traffic disabled.

1. Provision a dedicated empty database. Verify the database name, server, schema and identity independently. Set DATABASE_URL and the secrets above in the operator environment. Start one API instance with schema creation rights to initialize tables, problems, events and SIH statements. Stop it before provisioning. No default administrator is created.
2. From the application root with the backend dependencies installed, run `python -m backend.bootstrap_admin`. Enter a verified operator email, unique username, name, phone and a password-manager generated password of at least 16 characters and at most 72 UTF-8 bytes. The password prompts are hidden. Keep credentials out of command lines and logs. Use a single provisioning operator. The command refuses an existing super administrator and duplicate identities.
3. Restore the restricted runtime role, start the API and sign in through the portal. Confirm the super dashboard and an authorized admin read. Provision separate named scanner accounts and confirm they cannot open super reports. Store emergency access according to the club's credential policy.

## Remaining staging evidence

Use a dedicated local test cluster on 127.0.0.1 port 55497 with an audit role permitted to create disposable databases. Supply TEST_PG_PASSWORD privately and install backend/requirements-test.txt. Run `python -m backend.audit_checks --postgres` and `python -m backend.audit_checks --postgres --compat` in fresh processes with assertions enabled. Retire the isolated cluster after evidence collection. The backend service itself must never use this provisioning role.

Validate PostgreSQL 15 as used by Compose, Python 3.10 container dependencies, connection authentication, pooling, concurrent resets and first submissions, scanner conflicts, concurrent startup and transaction rollback. Test with an authorized schema-only representative copy if available. Complete the live service, browser and privacy checks in [security review](SECURITY_AUDIT.md) before approval.
