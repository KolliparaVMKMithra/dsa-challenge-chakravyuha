# Validation record

Windows, Node 26.15.1, npm 11.10.1, Python 3.12.6 and Chrome 159. Production Next builds served on loopback. The API used an isolated SQLite file, disposable local accounts, an isolated signing secret and blocked Requests egress. Browser network traffic was limited to loopback. No production service was exercised.

Check | Baseline 38d702d | Final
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
