# Outstanding release requirements

30 December 2026 · **Hold release**

- **Security and provisioning** — complete the rotation, bootstrap, email ownership, abuse prevention and privacy review in [SECURITY_AUDIT.md](SECURITY_AUDIT.md). Existing sessions require one fresh login. Historical admin accounts still exist wherever previously seeded. Confirm the public ranking and certificate identity policy.
- **Authorized staging required** — FastAPI could not connect to the isolated PostgreSQL listener because the sandbox denied sockets. Single-user SQL checks exclude psycopg connection behavior, schema upgrades and locks. Run the PostgreSQL suite against an isolated development cluster and rehearse legacy migrations, case-insensitive duplicates, time zones, simultaneous first submissions, role changes, scanner collisions and roster transfers. Review retained enrollment and inactive problems before launch. No production cleanup was run.
- **External services** — verify signup, reset, event and SIH delivery, bulk recipient isolation, signed links, QR rendering in target mail clients and canonical domains. Test provider outage and retries. Real outbound requests were disabled. A missing reset webhook causes 503. Anonymous signup and external proof authenticity remain policy decisions.
- **UI and hardware** — complete native network browser tests against a staging reverse proxy, real camera permissions and multi-scanner operation, keyboard and screen reader checks in all dialogs, production image optimization, full film playback, external portals and downloads, Firefox, Safari and physical mobile. Repeat performance and API load measurements at representative scale.
- **Workflow depth** — browser coverage excludes many destructive controls, every pagination combination, certificate QR round-trip, all survey choices and live SIH timing. Independently validate scoring ties, shortlist cutoffs, full Excel and CSV contents and historical aggregates. Deletion removes related records under existing cascades. Decide archival and retention requirements before use.
- **Publication** — verify the remote branch and PR after network access is available. No merge or deployment is part of this pass.

Previous reports are historical. They predate the recovery, data and regression changes recorded in [the audit](COMPLETE_APPLICATION_AUDIT.md).
