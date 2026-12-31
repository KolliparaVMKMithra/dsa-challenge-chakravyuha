# Data integrity report

## Reconciled results

Synthetic fixture | Expected | Observed
---|---|---
Fresh installation | 0 students | Aggregate API returned 0
106 students plus 2 administrators | 106 students | Home and super dashboard showed 106
52 problems, one deactivated, temporary CRUD item removed | 51 active | Student and admin views showed 51
One inactive solve and one unsolved active record | 0 active solves | Sheet and dashboard returned 0
Corrected existing unsolved record, repeated writes and two simultaneous updates | 1 active solve | One record ID, first rank, filtered directory and workbook, admin detail, student card and home agreed
Streak of seven with last activity five days earlier | 0 | Identity read returned 0
One person scanned in both sessions | 2 sessions and 1 attendee | Export contained 1 FN and 1 AN, report showed 1 present
One CodeChef proof, 106 eligible | 0.9 percent rounded | Admin card showed 0.9 percent
One SIH team | 1 team and 6 members | Home and roster analytics matched
Synthetic room workbook | B2 on matched team | Member read returned B2
Two judges with five sevens each | Raw score 70 | Score list returned 70, then empty after deletion
Student signup and solve in browser | 0 → 1 | Still 1 after reload and next login

## Definitions and data paths

- Homepage requests /api/dsa/club-stats. The anonymous response contains counts and registration months only. Months reflect surviving SIH teams by creation time. Deleted teams cannot be reconstructed. No inferred daily activity, hackathon wins, finalist count or lifetime submission total is shown. API failure displays unavailable.
- Sheet submission validates the active problem and link, locks the account on PostgreSQL, upserts the unique student/problem pair and commits. The sheet reloads. Fresh reads use the same active and solved predicate for ranks, directory, event summaries, details and analytics. Per-difficulty counts sum to the active total for valid difficulty labels. Rankings order by count, unexpired streak, last solve, name and ID. The historical display cutoff remains. Certificate eligibility retains the original one historical solved record rule.
- A repeat submission updates its existing timestamp and link. Submission history is the latest record per problem. There is no attempt ledger. Streak activity follows the stored last-active day and successful submissions. Daily attendance uses the server calendar. Historical absences use retained accounts created by the end of that day. Deleted accounts and previous role changes cannot be reconstructed. Confirm the calendar zone in staging.
- Profile saves reuse student validation, refresh the profile and update the displayed name. Event registrations and attendance have separate keys. Team membership and corresponding event rows commit together. Leader writes check the account identifier. The admin roster edit also updates the leader reference. Score normalization remains relative to the highest raw total in a room.
- Contest participation is unique per account and week record. The dashboard derives past missed weeks without requiring a visit to the sheet. The reports exclude future enrollees and avoid declaring an open contest missed. Survey records are unique per student in each survey table. No daily survey history exists.
- Requests opt out of browser caching. Directory and scanner views suppress late results. Cross-page data was checked on fresh navigation and reload. Live synchronization of all open tabs, simultaneous first inserts, competing roster changes, and production drift remain staging work. No existing rows were backfilled or deleted by this audit.
