# Feature verification matrix

30 December 2026. All 12 route entries had desktop and phone checks in Chrome using both themes. Checks cover the states below. Every unlisted interaction variation, modal state, permission combination, hardware action or external destination remains partially verified or blocked as indicated. For individual writes and downloads see [API results](API_ENDPOINT_VERIFICATION_MATRIX.md).

Route or service | Scope exercised | Status | Limitation
---|---|---|---
/ | Counts, menu, portal focus, intro dialog, archive, departments, portrait dialog, Chakra scroll reversal and reduced motion | Partially verified | Full film playback, every biography and outbound link untested
/ and /signup | Registration redirect, form labels, signup without roll, dashboard, logout and login | Verified working | Chrome synthetic student path only
/ recovery | Modal dismissal, generic response, credential change, replay rejection and revoked session | Requires authorized staging verification | Code captured inside test process, inbox and end-to-end reset UI pending
/campus-guide | Local navigation, branding, theme and layout | Partially verified | Campus systems and access credentials excluded
/dashboard | One of 51 active, QR image and download, personal progress after reload | Verified working | Scoped to fixture
/dashboard standings | Stable ordering, public list, authenticated detail, hidden old timestamps, 106 accounts | Partially verified | Paging and every sort tie not exercised in browser
/dashboard certificates | Eligible PNG and ineligible rejection | Partially verified | Physical QR readback and print layout pending
/dsa | Search, empty results, topic anchors, unsolved filter, dialog, actual submission and refresh | Issue identified and resolved | Existing unsolved row now becomes solved. No LeetCode service call
/dsa contest | Contest write, valid proof, invalid proof, participation retrieval, named mobile control | Partially verified | Browser proof write and external proof verification pending
/events | Student and super views, event create, registration, duplicate rejection, attendance and deletion | Partially verified | Timed orientation modal, all eligibility permutations and event confirmation delivery pending
/events team | Six accounts, controlled open and closed windows, duplicate, leader edit, peer refusal | Partially verified | No timed browser registration run
/events/sih-dashboard | Team and room view, PS paging, leader selection, duplicate and deadline, override, clear, survey status and write | Partially verified | Remaining live panel, files, instrumented form and modal paths pending
/profile | Null roll, dialog dismissal, name edit, refresh, changed year, invalid year | Verified working | Scoped to student workflow
/feedback | Submitted screen, 15 answers, rejection of duplicate and readback | Partially verified | Survey submitted by API. Browser rating combinations pending
/verify/[id] | Dynamic eligible page, API valid and unknown IDs | Partially verified | External certificate destination and physical scans pending
/admin/scan | Attendance view and polling, both sessions and event scan via API, duplicates, export | Requires authorized staging verification | Actual camera, access denial, pause and multiple devices
/admin/super | All nine top-level tabs and expected reads, reported totals | Verified working | Tab switching and fixture totals only
/admin/super directory and roles | Search, list and export, detail, create and delete test admins, logins, student deletion | Partially verified | Promotions and all browser mutations pending
/admin/super catalog | Problem CRUD and contest creation | Partially verified | Browser editor and historical problem deletion policy pending
/admin/super events | Registration list and workbook, roster changes, room import, analytics, PS and scoring lifecycle | Partially verified | Multi-room ties and workbook contents need independent review
/admin/super surveys | Both survey read paths and Excel open | Partially verified | Browser CSV and full text rendering not exhaustively tested
/admin/super broadcasts | Missing provider, custom recipients, accepted and rejected simulated upstream responses | Requires authorized staging verification | No delivery or recipient privacy test on actual provider
Shared navigation and sessions | Stored theme, mobile keyboard, protected API refusals, expiration and logout | Partially verified | All cross-tab transitions and browser history after session expiry pending
Startup and storage | Repeat initialization, 226 PS rows, fresh PostgreSQL DDL and selected SQL | Requires authorized staging verification | Online PostgreSQL drivers, migration and contention tests pending
