# Feature Dependency Map

Page under frontend/src/app → utils/api.ts or direct fetch → backend/routes by prefix → database.get_db → SQLAlchemy. Static URL matches include shared paths across verbs. Dynamic URLs need handler review, particularly SIH registration and admin exports.

### /

POST /api/auth/signup; POST /api/auth/login; POST /api/auth/forgot-password/verify-email; POST /api/auth/forgot-password/reset

### /campus-guide

Local UI / navigation

### /dashboard

GET /api/auth/me; GET /api/dsa/dashboard-stats; GET /api/dsa/leaderboard; GET /api/dsa/students/{student_id}/detail; GET /api/dsa/certificate

### /dsa

GET /api/dsa/sheet; POST /api/dsa/submit; GET /api/dsa/codechef; POST /api/dsa/codechef/submit

### /events

GET /api/dsa/events; GET /api/dsa/events/my-details; GET /api/dsa/events/sih/my-team; PUT /api/dsa/events/sih/my-team; POST /api/dsa/events/sih/register; POST /api/dsa/events/{event_id}/register

### /feedback

GET /api/auth/me; POST /api/dsa/feedback; GET /api/dsa/feedback/status

### /profile

GET /api/dsa/profile; PUT /api/dsa/profile

### /signup

Local UI / navigation

### /admin/scan

POST /api/admin/scan; GET /api/admin/attendance/today; GET /api/admin/attendance/export; POST /api/auth/login; GET /api/dsa/events

### /admin/super

GET /api/admin/students; GET /api/admin/students/export; GET /api/admin/students/{student_id}/detail; GET /api/admin/problems; POST /api/admin/problems; PUT /api/admin/problems/{problem_id}; DELETE /api/admin/problems/{problem_id}; POST /api/admin/codechef/contest; POST /api/admin/bulk-email; GET /api/admin/reports/dashboard; GET /api/admin/scan-admins; POST /api/admin/scan-admins; DELETE /api/admin/scan-admins/{admin_id}; GET /api/admin/super-admins; POST /api/admin/super-admins; DELETE /api/admin/super-admins/{admin_id}; DELETE /api/admin/students/{student_id}; GET /api/admin/feedback; GET /api/admin/feedback/export; GET /api/admin/events; POST /api/admin/events; DELETE /api/admin/events/{event_id}; GET /api/admin/events/{event_id}/registrations; GET /api/admin/events/{event_id}/export; POST /api/admin/sih/teams; DELETE /api/admin/sih/teams/{team_id}; PUT /api/admin/sih/teams/{team_id}; GET /api/admin/sih/teams; GET /api/admin/sih/analytics; GET /api/admin/sih/export; GET /api/admin/sih/ps-analytics; GET /api/admin/sih/teams-with-ps; PUT /api/admin/sih/teams/{team_id}/ps; DELETE /api/admin/sih/teams/{team_id}/ps; GET /api/admin/sih/ps-list; GET /api/admin/sih/marks; GET /api/admin/sih/marks/{team_id}; POST /api/admin/sih/marks; DELETE /api/admin/sih/marks/{team_id}; GET /api/admin/sih/export-judging; GET /api/admin/sih/export-rooms; GET /api/admin/sih/export-leaderboard; GET /api/admin/sih/export-shortlist; GET /api/admin/sih/participants; POST /api/admin/sih/send-participation-email; GET /api/admin/sih/feedback; POST /api/auth/login; GET /api/dsa/leaderboard

### /events/sih-dashboard

GET /api/dsa/events/sih/my-team; PUT /api/dsa/events/sih/my-team; GET /api/dsa/events/sih/ps-list; GET /api/dsa/events/sih/my-ps; POST /api/dsa/events/sih/ps-select; GET /api/dsa/sih/feedback/status; POST /api/dsa/sih/feedback

### /verify/[id]

GET /api/dsa/verify/{student_id}
