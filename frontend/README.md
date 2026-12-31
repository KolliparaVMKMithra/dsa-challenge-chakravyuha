# Work on the frontend

Follow the [local setup](../README.md#run-locally) first. Run npm commands from this directory.

- `npm ci` installs the locked dependencies.
- `npm run dev` serves the App Router on port 3000.
- `npm run build` creates the standalone production output. Set `NEXT_PUBLIC_API_URL` before building.
- `npm run typecheck` checks TypeScript. `npm run lint` checks source and browser tests.
- `npm run test:ui` requires local servers and synthetic sessions. See [testing](../docs/testing.md).

## Find a page

| URL | Purpose |
| --- | --- |
| `/` | Home, login, recovery, gallery and club information |
| `/signup` | Registration |
| `/campus-guide` | Campus resources |
| `/dashboard` | Progress, QR, leaderboard and certificates |
| `/dsa` | Problem sheet and contests |
| `/events` | Event registration |
| `/events/sih-dashboard` | SIH team workspace |
| `/profile` | Account details and registrations |
| `/feedback` | Student feedback |
| `/verify/[id]` | Public certificate check |
| `/admin/scan` | Attendance scanner |
| `/admin/super` | Administrative workspace |

Edit routes in `src/app` and shared UI in `src/components`. The shared API client lives in `src/utils/api.ts`. Keep user-facing assets under `public` and bundled fonts under `src`. Check responsive layouts, theme persistence and reduced motion after visual changes.

The SIH download links use `public/events/sih-2026`. Next rewrites preserve the previous URLs. Keep the filenames and browser download tests in sync.
