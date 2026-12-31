# Use the club API

Start the backend with the [local setup](../README.md#run-locally). Open [Swagger UI](http://127.0.0.1:8000/docs) to inspect parameters, request models and responses. [OpenAPI JSON](http://127.0.0.1:8000/openapi.json) reflects the running application.

## Request flow

1. Check `GET /api/health` for application liveness. This check does not test database availability.
2. Use `POST /api/auth/login` with a synthetic account. Send a JSON object containing `username` and `password`. The username can be an email or supported roll number.
3. Keep the returned `access_token` private. Send `Authorization: Bearer <token>` to protected routes. The backend checks the account's current permissions.
4. Call `GET /api/auth/me` for your own account. The portal clears local sign-in state when a protected call rejects the session.

For a public example, run the following command from PowerShell.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/dsa/club-stats
```

## Route families

| Source | Operations | Purpose |
| --- | ---: | --- |
| [Application](../backend/main.py) | 1 | Health |
| [Authentication](../backend/routes/auth.py) | 5 | Signup, login, account details and two-step password recovery |
| [Student and public routes](../backend/routes/dsa.py) | 25 | Problem sheet, submissions, standings, contests, feedback, certificates, events, teams and profiles |
| [Administration](../backend/routes/admin.py) | 49 | Scanning, attendance, directories, admin accounts, reports, exports, judging and mail |

Use `GET /api/dsa/leaderboard` for standings. Anonymous rows contain rank, streak and solved count. Other fields can be null. The dashboard uses an authenticated request. `GET /api/dsa/certificate` returns an image for eligible students. Administrative workbook exports return binary content. Check the response content type before parsing JSON.

## Handle failures

| Status | Client action |
| --- | --- |
| 400 or 422 | Check submitted fields. Validation details can include an array with `loc`, `type` and `msg`. |
| 401 | Sign in again or check the credentials. |
| 403 | Check the account's assigned role and team membership. |
| 404 or 409 | Refresh stale records before attempting a change. |
| 413 or 429 | Reduce the request size or wait for the indicated retry interval. |
| 5xx | Check service health. Confirm whether a write or delivery succeeded before retrying. |

Keep correlation IDs for private support. Never paste authorization headers, API bodies or student records into an issue. See the [client](../frontend/src/utils/api.ts), [schemas](../backend/schemas.py) and [integration checks](../backend/audit_checks.py).
