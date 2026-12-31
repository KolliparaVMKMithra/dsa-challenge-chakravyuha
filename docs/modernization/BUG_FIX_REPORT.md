# Functional restoration log

Original behavior is from source comparison unless execution is explicitly noted. Each row describes a scoped fix and its evidence. See the operation matrix for HTTP outcomes.

Area | Root cause and change | Evidence or residual risk
---|---|---
Recovery and login | Email lookup disclosed the credential. Deliver an expiring code outside the response, bind it to the credential version, invalidate prior sessions and share identity checks | Generic response, valid change, failed replay and expired access tested. Delivery unverified
Admin identity | Student write validators rejected admin usernames on reads. Preserve usernames for response serialization | Created, authenticated, fetched and deleted both admin types
Startup and DB | Restarts replayed embedded admins, rewrote problem states, removed registrations for matching event names, reopened events and performed implicit enrollment. Seed empty installations only and preserve explicit registrations | Repeated startup retained inactive problem, workbook import skipped 226 existing rows. Review historic YUKTI enrollment expectations
Database hygiene | URLs appeared in logs and automatic database creation interpolated names. Remove URL logging, quote database identifiers, enable SQLite foreign keys and return 409 on integrity conflicts | SQLite writes and deletes passed. Online PostgreSQL startup unverified
OpenAPI | Unresolved BackgroundTasks reference prevented schema generation during execution | Removed unused parameter. OpenAPI exposed 80 operations
Progress | Solves included inactive or failed records and resubmission left false flags. Share active solve logic and refresh existing records under account lock | Sheet, detail, rank, reports, home, filtered workbook and repeated updates agreed
Analytics | Sessions double-counted people, open contests counted misses, inactive streaks remained visible, directory queried counts in loops | Distinct attendance, eligible denominator, date-aware streak, grouped queries and zero-solve topic rows. See reconciliation
Homepage | Counters and history were literals. Add anonymous aggregate endpoint and monthly team chart with explicit loading, empty and failure states | Chrome displayed 106, 1, 1, 6 from records
Profile and student access | Profile writes bypassed signup constraints, name stayed stale, missing rolls prevented self-highlight | Shared validation, fresh name, rank by ID, SIH link and credential checks. Edit persisted through login
Events and SIH | Admin attendance shown as registration, stale room prompts and deadlines, partial roster commits and missing leader synchronization | Explicit admin mode, room and window labels, server deadlines, atomic writes, six-person validation, ID checks and admin leader updates. Replayed open and closed dates in tests
Judging | Delete referenced an undefined variable. Missing score fields silently became zero | Load or return 404 and require ten bounded integers. Initial DELETE raised NameError, retest returned 200 then 404
Surveys and workbook | Missing limits, missing SIH membership check, case-sensitive room file lookup and duplicate submissions | Length bounds, participant requirement, actual workbook name and override, conflict handling. Synthetic B2 import and second survey rejection passed
Delivery | Bulk endpoint only logged mail. Participation counted provider rejection as success | HTTPS acceptance required, explicit failures and no debug recipients. Disabled and simulated provider paths tested
Scanner and UI | Super scanner navigation disagreed with server role, requests could race, errors looked empty, icon lacked accessible name and survey completion lacked heading | Role check aligned, stale read guards, visible errors and labels. Final 48 axe checks clean
Regression harness | Old probe relied on seeded credentials and a server that could send mail | Compatibility entry runs isolated tests. Added browser error checks and write persistence case
