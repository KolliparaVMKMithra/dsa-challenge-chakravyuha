# Chakravyuha modernization

The original Next.js 14 and FastAPI application serves the public club site, campus resources, member accounts, YUKTI and CodeChef activity, QR attendance, verification, SIH team registration, feedback, judging and administrative reporting. See [architecture](REPOSITORY_AUDIT.md), [routes](FEATURE_INVENTORY.md), [dependencies](FEATURE_DEPENDENCY_MAP.md), [79 operations](API_INVENTORY.md) and [assets](ASSET_INVENTORY.md).

## Official branding and themes

The current website uses the club's original green and gold emblem. See [asset provenance](ASSET_INVENTORY.md#official-branding) for the source images. The header uses the horizontal wordmark, while the rail uses the stacked artwork. The canvas maze, oversized repeated name, caption and rotation buttons have been removed. The hero leads with the official emblem on phones and pairs it with the club description on larger screens. The existing film opens from a thumbnail of the club photograph DSC01551.JPG.

The original image rotates around its gold hub, which is slightly right of the image center. The target angle follows native vertical scrolling in both directions. A time-based animation eases to that angle and stops requesting frames. The navbar image is static. Reduced motion disables rotation, including when changed during a visit. No dependencies or source artwork changed.

The sun or moon switches the whole site immediately. A root script restores the existing theme preference before paint. The shared provider handles switching and other tabs, and semantic CSS variables control both palettes. Dark is the initial default. The desktop workspace control is at the top of the rail. On mobile it sits alongside the menu. The content and API contracts are unchanged.

View | Dark | Light
---|---|---
Desktop before | ![Previous dark desktop](screens/dark-home.jpg) | ![Previous light desktop](screens/light-home.jpg)
Desktop now | ![Dark homepage](screens/chakra-dark.jpg) | ![Light homepage](screens/chakra-light.jpg)
Phone before | ![Previous dark phone](screens/dark-home-mobile.jpg) | ![Previous light phone](screens/light-home-mobile.jpg)
Phone now | ![Dark phone](screens/chakra-dark-mobile.jpg) | ![Light phone](screens/chakra-light-mobile.jpg)
DSA | ![Dark DSA](screens/dark-dsa.jpg) | ![Light DSA](screens/light-dsa.jpg)
Phone DSA | ![Dark mobile DSA](screens/dark-dsa-mobile.jpg) | ![Light mobile DSA](screens/light-dsa-mobile.jpg)

The comparisons below document earlier revisions and predate this correction.

## First modernization through 5c4e778

The home page keeps the club copy, team biographies, logos, gallery, growth information, campus links and intro film. A CSS-driven SVG formation responds to hover. Playback starts only on request. Existing Geist fonts and responsive Next images replace remote font fetching and full-resolution gallery transfers. No 3D library was added.

The shared layout now uses a skip link, role-aware navigation, updated typography, visible focus, responsive controls and light/dark colors. Motion preferences disable transitions and DSA confetti. Keyboard access covers team portraits, growth nodes and key dialogs. Search and unsolved filtering use the real topic sheet. Mobile rows preserve the title, difficulty, solve link, submission status and action. The app reports actual topic totals and guides users to the accepted LeetCode URL pattern.

Signup now opens registration. Profile and event background effects no longer widen phones. The attendance key stays local for QR rendering. The scanner module loads on launch. Existing API routes, role requirements, exports, webhooks, event dates, judging logic, assets and data files remain. Admin list serialization alone changed server-side. Null roll numbers now produce an empty string for the existing response field. No migration or record updates are required.

## Second visual pass

The landing page now pairs the existing mark and copy with a projected brass Chakravyuha. Rotate turns nine concentric paths in place. The intro uses a user-initiated film dialog. A captioned archive, growth chart and department selector lead to biographies and a split login and registration section. The original photographs, portraits, figures, film and account fields remain. See [design research and motion decisions](DESIGN_REFERENCES.md).

The desktop rail adapts to the signed-in role and collapses to a menu on smaller screens. The dashboard separates progress, history and keyboard-accessible standings from the attendance pass. Phones get a direct link to the QR. An index links to actual sheet topics. Event rows pair archive photographs with the existing actions. The SIH roadmap uses the selection deadline to avoid conflicting labels. The profile, indexed survey, campus directory, certificate, scanner and administration workspaces use the same typography with layouts specific to their tasks.

The second pass changed no backend files, request contracts, packages, lockfiles, source assets, migrations or deployment settings. The first seven commits are intact. The browser tests still check each admin response.

## Visual comparisons

View the linked files at full size to compare typography and spacing. The first two columns preserve the original report captures. The last column uses the Windows standalone build with isolated accounts.

Screen | Original | First modernization | Second visual pass
---|---|---|---
Home | ![Original Home](screens/before-home.jpg) | ![First Home](screens/after-home.jpg) | ![Second Home](screens/phase2-home.jpg)
Phone | ![Original Phone](screens/before-home-mobile.jpg) | ![First Phone](screens/after-home-mobile.jpg) | ![Second Phone](screens/phase2-home-mobile.jpg)
Sheet | ![Original Sheet](screens/before-dsa.jpg) | ![First Sheet](screens/after-dsa.jpg) | ![Second Sheet](screens/phase2-dsa.jpg)
Phone sheet | ![Original Phone sheet](screens/before-dsa-mobile.jpg) | ![First Phone sheet](screens/after-dsa-mobile.jpg) | ![Second Phone sheet](screens/phase2-dsa-mobile.jpg)

[Events before this pass](screens/after-events.jpg) · [Events now](screens/phase2-events.jpg) · [Phone events](screens/phase2-events-mobile.jpg) · [Photo archive](screens/phase2-gallery.jpg)

## Validation and handoff

See the [testing report](TESTING_REPORT.md) for all nine browser checks, measurements, responsive widths and verification limits. Start at the homepage and try scrolling in both directions, Watch intro and the archive. Sign in with a disposable student for the sheet, pass and rankings. Use separate role sessions for scanner and administration.

Branch `feature/complete-ui-ux-modernization-v2` started at 38d702d. The first pass ended at 5c4e778. The second includes b24bd15 (cover and archive), abc8eda (workspaces), 33293b6 (deadline and regression tests) and 2947a94 (phone chart layout and regression). Use [branch history](https://github.com/chakravyuha-club/dsa-challenge-chakravyuha/commits/feature/complete-ui-ux-modernization-v2) for the documentation commit.

Review [open risks](KNOWN_ISSUES.md) before release, particularly account recovery. Validate the Linux and PostgreSQL environment separately. No PR or hosted preview was created in this pass. Merging main triggers the existing EC2 deployment.
