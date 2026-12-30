# Security review

30 December 2026. Defensive source review and local permission tests with synthetic identities only. This is not a penetration test or a production attestation.

## Resolved locally

- The recovery request previously granted a usable reset credential directly. It now returns the same message for known and unknown addresses when configured, with no name or token. Delivery uses POWER_AUTOMATE_RESET_WEBHOOK_URL over HTTPS. Without that configuration the route returns 503. The form requires the emailed code. The 15-minute token has a distinct audience and binds to account, email and credential version. A conditional update checks the old hash at write time. Test cases rejected an expired code, a replay, a reset token as a session and a bearer session after change.
- The bearer verifier checks expiration and credential version against the account. Existing tokens without the new claim require login again. The role comes from the current record. Recovery throttling is per process, one request per normalized address per minute with a bounded active set. It is insufficient as distributed abuse prevention.
- Removed fixed admin creation, embedded signing and database fallbacks, mock credential logs, outbound QR rendering links and the old credential-dependent verification script. Database creation uses parameterized lookup and quoted identifiers. PostgreSQL and Docker require an explicit signing key. Local SQLite uses an ephemeral key if unset.
- Permission probes covered anonymous access to protected routes, students calling administrative operations and attendance accounts calling super-only operations. Leader-only writes bind to the leader account. SIH-linked profile email changes and student deletion are guarded. Admin promotion requires matching identifiers and cannot silently change one's own role.
- Spreadsheet generation writes formula-shaped user values as text. The SIH CSV path escapes quotes and guards formula prefixes. Headers and cell-level compatibility still need review with target spreadsheet clients. No public binary upload endpoint was identified.

## Release blockers and decisions

1. Inventory and rotate every historical secret, signing key, seeded password and webhook URL including deployment defaults, repository history and archived logs. Existing accounts and infrastructure were untouched. Confirm administrative access before rollout. Provision the first administrator through a controlled operator process on a fresh install. Never restore a shared default account.
2. Configure independent strong JWT_SECRET_KEY, RESET_TOKEN_SECRET and recovery webhook values. Validate the email, subject and html_body contract with an authorized recipient, rate controls, timeouts and delivery monitoring. Review other webhook recipient handling, user text in HTML, redirects, QR retention and the destination domains. A positive provider response only confirms acceptance.
3. Review browser bearer storage, sign-out on shared devices, CSP, trusted CORS origins, HTTPS, centralized login and recovery limits and session revocation requirements. Logout clears client state. There is no server-side denylist for copied bearer tokens.
4. Review public leaderboard identity fields and public verification metadata with the club. These existing contracts were retained. Review signup email ownership, profile email changes, team contact visibility, external proof verification and privileged access to QR keys. Confirm that operational scripts, exports and database backups are access-controlled.
5. Verify staging role transitions, simultaneous changes and legacy data before deployment. Check dependency advisories separately. This run did not change deployment configuration or perform a live dependency or infrastructure scan.
