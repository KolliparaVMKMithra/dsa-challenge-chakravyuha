# Issues And Findings

Baseline Chrome found 113px profile overflow at 375px, unnamed mobile navigation, rating and scanner controls, low contrast, duplicate main landmarks and skipped heading levels. Signup redirects to login. Intro is 96.75 MB and raw event photos exceed 30 MB. Lint failed with 228 errors. No test script. Build skips lint and type checking.

Release review required for account recovery identity verification, embedded defaults, database connection logging and seeded access. Coordinate remediation privately with maintainers. Do not use existing defaults in production. No live security testing, credential changes or migration.

Final · Removed remaining registration blur, solved page overflow, corrected stale DSA quantities and URL guidance, fixed a nullable admin roll response and removed the external QR request. See TESTING_REPORT.md for verification and KNOWN_ISSUES.md for outstanding review.

## Phase two review

Chrome found a desktop scroll area equal to the rail width. The footer combined a full-width utility with a left margin. Flex stretching now accounts for that margin. Light theme profile streak and campus return controls needed explicit color pairs. The dashboard pass was several screens down on narrow phones, so the header now links to it. The SIH countdown showed a closed window beside fixed Active labels. The roadmap uses the existing deadline and the duplicate labels are gone. No event rules changed.
