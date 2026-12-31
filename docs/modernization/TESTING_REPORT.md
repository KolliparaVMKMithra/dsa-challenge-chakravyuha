# Local staging follow-up · 30 December 2026

**Merge on hold.** See the [release checklist](RELEASE_READINESS.md). The following results supersede the earlier local transport and startup findings where indicated.

| Check | Observed result |
| --- | --- |
| FastAPI and PostgreSQL 18.4 | 339 ASGI requests across all 80 operations passed. Fresh schema, 226 workbook statements seeded, synthetic writes read back, role checks and negative cases included. |
| FastAPI and SQLite | Same 339 checks passed. Per-operation sets of HTTP status codes matched the PostgreSQL run. |
| Representative installed schema | 32 additional requests per engine passed. Used the unchanged 734673e ORM schema and synthetic credentials. A partial schema failed preflight. Two full restarts issued only SELECT or SQLite catalog PRAGMA statements. Closed event, zero problems, three existing bcrypt hashes and four accounts remained intact. |
| Provisioning and access | First-admin service function succeeded once and refused another super creation. Existing super and attendance accounts authenticated with non-student usernames. Super could list events. Scanner could read attendance and received 403 for admin event management. Interactive terminal prompts were not automated. |
| Recovery | Missing, HTTP, missing-host and invalid-port settings returned 503. Mock HTTP delivery checked destination, JSON keys, timeout, no redirects, acceptance and rejection logging. Repeated and unknown requests returned the same message. Reset succeeded once. Replay, expired token, use as bearer, unversioned JWT, old password and prior student session failed. Unrelated admin sessions remained valid. No mail left the machine. |
| Browser over loopback HTTP | Next on 4811 and Uvicorn on 4812 with separate disposable SQLite data. Three isolated Playwright contexts authenticated through the homepage and reached /dashboard, /admin/super and /admin/scan. All 13 observed API responses were 200 with no page exceptions or failed API requests. A separate synthetic signup, browser code request, form reset with a local delivery sink and new-password login all returned 200. The login modal is on /, not a /login route. |
| Build and checks | Next production build passed. Separate npm run lint and npm run typecheck passed. python -m unittest backend.test_schemas passed one test. Next start warned about standalone output. Container startup remains open. |

### Transport and scope

Windows denied the shell's TCP connection to the isolated PostgreSQL listener with WinError 10013. A local test-only adapter connected the SQLAlchemy PostgreSQL dialect to postgres --single over standard input and output. The FastAPI TestClient used an event-based wakeup in place of a socket pair. PostgreSQL executed the SQL and persisted records in newly named isolated schemas. This bypasses normal connection initialization, psycopg2 wire transport and driver row decoding. One serialized connection cannot establish multi-client locking or race safety. This adapter is local only. The supported rerun commands in the release checklist use the real driver.

The first compatibility fixture omitted a required event description. Both databases rejected it. The corrected fixture passed both suites. No existing schema was migrated and no production snapshot was used. The preview used the local mail sink and was launched before the stricter malformed webhook URL check. The API suites exercised the final validation code.

For normal SQLite verification run `python -m backend.audit_checks` and `python -m backend.audit_checks --compat`. The two PostgreSQL commands and outstanding service checks are in the release checklist.

---

# Reliability verification · 30 December 2026

Results below supersede older coverage statements for this branch. The original reports follow for comparison.

Check | Result | Scope
---|---|---
Backend schema unit test | Pass | python -m unittest backend.test_schemas
SQLite and FastAPI | Pass | 339 requests plus one browser setup write, 80 distinct operations, synthetic database, Requests egress disabled
PostgreSQL 18.4 | Partial | Single-user transaction with compiled SQLAlchemy table definitions and synthetic student, problem, submission and attendance rows. One ranked solve and one distinct attendee. Rolled back
Lint and TypeScript | Pass | npm run lint and npm run typecheck, run separately
Production build | Pass | npm run build, 15 static generation entries, dynamic verification page
First-load JS | Measured | Home 122 kB versus previous 123 kB, DSA 99.2 kB, scanner 96 kB, super 124 kB. No runtime latency or field measurement
Chrome 159 | Pass | All 13 Playwright cases including authenticated routes, nine admin tab reads, QR download, signup, solve, reload, profile save, logout and login
Accessibility and layout | Pass in sampled states | 12 entries × two themes × 320 and 1440 CSS pixels. 48 axe runs without violations or document overflow. Initial CodeChef button and completed feedback heading failures resolved
Network and exceptions | No unexpected failures recorded in final sweep | Local request adapter, response statuses, failed requests and page exceptions. Navigation cancellations excluded

The browser used Chrome over Playwright pipes. The offline sandbox denied loopback sockets. A local harness loaded the production Next HTML, RSC and assets, served the dynamic route through Next's request handler and forwarded API requests to the real FastAPI TestClient over standard input. An event-based asyncio wakeup replaced the unavailable socket pair in the local harness. The harness invoked the test callbacks and assertions directly, substituting local transport for the suite's normal network routing. This was not a stock networked Playwright CLI run. Image optimization, server transport, TLS, reverse proxy, caching headers and actual email delivery were not verified. The first build produced a stale Browserslist advisory.

The API harness checked both clocks for SIH, read back writes, tested wrong roles and repeat operations, opened generated Excel workbooks, checked filtered student totals and checked PNG signature. A transport double captured the reset code. Mail tests simulated accepted and rejected responses without real recipients. Browser display evidence appears in [data reconciliation](DATA_INTEGRITY_REPORT.md). Check [remaining requirements](KNOWN_ISSUES.md) before release.

## Reproduction on a network-enabled development machine

Use Python 3.12 with backend/requirements-test.txt installed. From the root run python -m backend.audit_checks. Use a new process with assertions enabled. The optional --postgres flag creates a randomly named database on an isolated audit-owned cluster at 127.0.0.1 port 55497 with TEST_PG_PASSWORD. It never uses the ambient DATABASE_URL. Retire the disposable cluster after testing.

For local browser testing run python -m backend.audit_checks --serve and set NEXT_PUBLIC_API_URL to http://127.0.0.1:4812 before building the frontend. Start the local Next preview on port 3000. Load TEST_STUDENT and TEST_SUPER_ADMIN from the student and super fields in the ignored .qa/browser.json file, then set TEST_ISOLATED=1 and run npm run test:ui from frontend. Use TEST_BROWSER=chrome for installed Chrome. The write test creates a disposable account. Never point it at a shared environment. Keep session files private and discard after testing.

---

# Validation record

Windows, Node 26.15.1, npm 11.10.1, Python 3.12.6 and Chrome 159. Production Next builds served on loopback. The API used an isolated SQLite file, disposable local accounts, an isolated signing secret and blocked Requests egress. Browser network traffic was limited to loopback. No production service was exercised.

Check | Baseline 38d702d | First modernization
---|---|---
npm ci | passed | passed after stopping Windows processes holding the Sharp DLL
npm run lint | 228 errors | zero errors and warnings
TypeScript | npx tsc --noEmit passed | npm run typecheck passed
npm run build | passed | passed, 15 static build entries
Frontend tests | no project runner | 6 Playwright tests passed
Backend tests | no unit suite found | unittest backend.test_schemas passed with null and populated roll numbers
Home resource transfer | 30,768 KiB | 328 KiB
Home first-load JS | 119 kB | 124 kB
Scanner first-load JS | 203 kB | 95.8 kB
Profile at 375px | 113px horizontal overflow | none

Transfer is a single local Chrome resource timing sample roughly one second after DOMContentLoaded, excluding the document and unrequested video. It varies with timing, image caching and viewport. It is not a field metric or a Lighthouse score. The Next image runtime adds some shared JS.

## Browser coverage

Visited all 12 routes in FEATURE_INVENTORY at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels. Measured document width at each size. No final page overflow. Recorded 24 baseline and 36 final viewport screenshots. Selected non-sensitive comparisons are in screens. Mobile signup also tested directly at 375px since resizing a scrolled desktop page changes the visible section.

Axe ran on each final resting state at 320px with no reported violations. Additional light-mode scans on dashboard, DSA, events, SIH, profile, feedback and campus guide passed after contrast corrections. No uncaught page errors recorded on the final sweep. Ineligible certificate lookup correctly returned 400. Unregistered SIH returned to events before a test team was added. Tested the registered team view separately. Results do not certify every modal or assistive technology.

Playwright exercised the mobile menu, introductory video dialog, portal entry, recovery dialog dismissal, signup labels and visibility, search and empty states, unsolved filtering, DSA dialog and link format, QR rendering and download, mobile profile edit dismissal and nine admin tabs with explicit HTTP 200 assertions. Additional browser checks covered a team portrait, failed login, leaderboard and SIH tabs. The first admin tab test only asserted selection. Server logs exposed two 500 responses. Both lists returned 200 after the schema fix and the test now waits for each response.

## Isolated API checks

Health, signup, password login, current user, sheet retrieval, valid submission, eligible verification and PNG certificate returned 200. Invalid submission returned 422. Anonymous profile lookup returned 401 and a student directory request to the admin endpoint returned 403. Attendance accepted a local QR key. Attendance, student directory, feedback, judging, rooms, leaderboard and shortlist downloads returned 200 with ZIP signatures. Contents and scoring accuracy were not independently validated. These were integration probes, separate from the committed unit test.

See README for commands and KNOWN_ISSUES for gaps.

## Second visual pass at 2947a94

- Lint and the separate TypeScript check passed. Next generated 15 static entries. Served the standalone server with its public and static directories on loopback. The schema regression passed. The unchanged dependency tree used the previous clean installation.
- All nine Playwright tests passed in the standalone build. The three additions cover the formation, archive, team dialog, desktop width, mobile chart geometry, attendance link, menu dismissal and topic navigation. The admin test retains all nine HTTP checks with an indexed loop compatible with the TypeScript target.
- Captured 24 starting images and 36 final images across 12 routes. Repeated the eight widths above on each route. No horizontal document overflow. Axe reported zero violations on the 12 resting views at 320px. Separate checks in the light theme covered the seven named member and directory pages plus home. Chrome tested rotation with regular and reduced motion. The regular motion run also exercised the archive, team dialog and rankings.
- The first desktop pass caught a footer width error. Visual review subsequently found the progress ring touching chart labels at 375px even with no document overflow. The final test checks that the dial ends above the bars.
- Next reported 123 kB home first-load JS, 99.1 kB DSA and 95.8 kB scanner. The home resource snapshot was 368 KiB at 1440px versus 328 KiB in the first report. This single sample varies with image selection and cache state.
- Confirmed local authentication for two student accounts and both administrative roles. The broader write and export probes above belong to the first pass. No production connections or live event operations were used for this review.

## Official logo and global theme verification

- Executed the 12 routes listed in FEATURE_INVENTORY in local Chrome with the standalone Next server and isolated FastAPI review database. The signup redirect was checked at the registration form and the verification route used an eligible disposable student. The SIH view used the registered student.
- Captured 48 images at 1440 and 375 CSS pixels in both palettes. The local review gallery is .qa/theme-review.html. Only selected homepage and DSA images are tracked. The full collection includes a local attendance QR and is kept out of Git.
- Checked the visible toggle, layout width, decoded navigation logo and 44px target at 1440, 375 and 320. Switched by keyboard on mobile, reloaded with light selected, switched back and reloaded with dark selected. Automated scans on the settled pages at 1440 and 320 produced 48 empty axe violation lists. Earlier captures during loading were discarded.
- With external JavaScript bundles blocked, fresh contexts with preloaded preferences already showed the intended root class and background on the first animation frame. The favicon returned HTTP 200. Additional light contrast checks covered recovery, team details, profile editing, standings, DSA submission and the administrative tabs.
- Review of the light verification screen revealed an opaque watermark caused by a broad gold text override. Scoped the recovery control color to its button, then repeated affected checks. Existing baseline limitations for browsers, physical hardware and live operations still apply.
- The production build, separate lint and TypeScript gates, schema test and all 12 Playwright cases passed. Home first-load JS was 124 kB. No dependencies or backend files changed.

## Scroll refinement at ee046d2

The standalone Next build passed with 15 static entries and 123 kB of first-load JS for home (124 kB previously). Lint, separate TypeScript checking, all 12 Playwright cases and the backend schema unit test passed. The two tests that referenced the removed maze now check the scroll response, static wordmark and reduced motion. Archive and member dialog assertions remain.

- Measured actual computed image transforms at 320, 375, 390, 768, 1024, 1280, 1440 and 1920px in Chrome. Checked an intermediate frame, the settled angle, a later stationary frame and a reversal. Changing to reduced motion cleared rotation. The navbar image stayed fixed.
- Chromium touch emulation at 375 and 768px produced 46.4 degrees at 145px of document scroll and 16 degrees after returning to 50px. Desktop wheel input produced 51.2 degrees at 160px and returned to 16 degrees. These are emulations, not physical-device measurements.
- Visited all 12 routes using isolated sessions. Checked keyboard and pointer switching, saved theme after refresh, navigation, logo decoding, target dimensions and horizontal overflow. No axe violations in the 48 settled page scans across two palettes and two widths (320 and 1440px). The root palette and background were also checked in fresh contexts with application JS bundles blocked.
- Saved the before and after homepage in both themes. The local .qa/scroll-review.html gallery includes the four starting captures and all 48 final desktop and phone captures. The report includes only public homepage comparisons. QR and account screens remain local.
- Coverage is limited to the states exercised in Chrome. The earlier staging, browser and account recovery caveats still apply. No production data was used.
