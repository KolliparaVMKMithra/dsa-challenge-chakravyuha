# Prepare a deployment for review

The [Compose file](../../docker-compose.yml) defines PostgreSQL 15 and separate frontend and API images. Keep the Compose project name, database target and volume identity consistent with the installation. Changing the working directory or project name can select a new volume.

## Configure the services

| Setting | Purpose |
| --- | --- |
| `POSTGRES_PASSWORD` | Database container credential. An existing volume retains its original database credentials. |
| `DATABASE_URL` | SQLAlchemy runtime connection for a restricted role. In Compose, the database service name is `db`. |
| `JWT_SECRET_KEY` and `RESET_TOKEN_SECRET` | Independent, randomly generated secrets of at least 32 bytes each. Coordinate key changes with sign-in and recovery. |
| `POWER_AUTOMATE_RESET_WEBHOOK_URL` | Optional approved HTTPS delivery endpoint. Password recovery requests return HTTP 503 when unconfigured. Recovery mail uses `email`, `subject` and `html_body`. |
| `NEXT_PUBLIC_API_URL` | Public API origin without a trailing slash or `/api`. Next embeds it at build time. |
| `CORS_ORIGINS` | Comma-separated list of approved frontend origins. |
| `API_MAX_BODY_BYTES` | Backend body limit. Keep it aligned with the ingress. |

Optional delivery settings include `POWER_AUTOMATE_SIGNUP_WEBHOOK_URL`, `POWER_AUTOMATE_EVENT_WEBHOOK_URL`, `POWER_AUTOMATE_SIH_WEBHOOK_URL` and `POWER_AUTOMATE_WEBHOOK_URL`. Check recipient scope and delivery with an approved test sink. Configure per-minute controls with `LOGIN_PER_MINUTE`, `SIGNUP_PER_MINUTE`, `RESET_PER_MINUTE`, `SUBMIT_PER_MINUTE`, `EXPORT_PER_MINUTE` and `EMAIL_PER_MINUTE`. Coordinate shared ingress limits across replicas.

## Validate the release

1. Run [the regression suite](../testing.md). Validate configuration with `docker compose config --quiet` from the root. Use an isolated environment and avoid printing expanded secrets.
2. Build the [frontend](../../frontend/Dockerfile) and [backend](../../backend/Dockerfile) in staging. Keep `public` and `.next/static` with the standalone server. The backend build context contains the seed workbook, certificate logo and fonts.
3. Check the [Nginx template](../../infrastructure/nginx/chakravyuha_nginx.conf) in the HTTP context. Route `/api/` to loopback port 8000 and other requests to 3000. Terminate TLS at an approved ingress, verify host names and forwarded headers, and run `nginx -t` on the configured host.
4. Verify the database identity and a restorable encrypted backup. Test health, login, an authorized admin read, a certificate and event downloads. Keep operational workbooks outside both images.
5. Review the [manual workflow](../../.github/workflows/deploy.yml). It targets main and the production environment. Configure required reviewers and environment secrets `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY` and `EC2_HOST_FINGERPRINT`. Verify the fingerprint independently. Dispatch only with release approval.

For rollback, preserve logs, stop rollout and restore the last approved compatible images and configuration. Keep existing volumes, current secrets and recent writes. Verify record counts and login before reopening traffic. Do not bootstrap an installed database or use seeding as a restore method.
