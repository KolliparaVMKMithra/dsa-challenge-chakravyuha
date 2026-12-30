# Api Inventory

Baseline 38d702d · 79 operations. Static extraction from backend/main.py and routes. Inputs use schemas.py (body models), path placeholders and query defaults. Return expressions include nested helper returns where inferred. Handler means inspect inline checks, not necessarily anonymous. Dependencies in auth.py enforce bearer roles. HTTPException detail and FastAPI validation arrays flow to utils/api.ts. Spreadsheet and certificate responses are binary.

Operation | Source | Dependency | Input | Response model or inferred keys | Model references
---|---|---|---|---|---
GET /api/health | main.py:397 health_check | handler | — | status, time | —
POST /api/admin/scan | admin.py:24 scan_qr | get_current_attendance_admin | payload: Dict[str, Any] | success, student_name, name, roll_number, branch, year, session, time | Student, Attendance, Event, EventRegistration
GET /api/admin/attendance/today | admin.py:121 get_today_attendance | get_current_attendance_admin | session: str='forenoon', event_id: Optional[str]=None | [{'timestamp': r[0], 'marked_by': r[1], 'full / result | Student, Attendance, Event, EventRegistration
GET /api/admin/attendance/export | admin.py:189 export_attendance | get_current_attendance_admin | start_date: Optional[str]=Query(None), end_date: Optional[str]=Query(None) | StreamingResponse(stream, media_type='applica | Student, Attendance
GET /api/admin/students | admin.py:307 get_students_directory | get_current_super_admin | search: Optional[str]=Query(None), branch: Optional[str]=Query(None), year: Optional[int]=Query(None) | result | Student, Problem, Submission, Attendance
GET /api/admin/students/export | admin.py:361 export_students_directory | get_current_super_admin | search: Optional[str]=Query(None), branch: Optional[str]=Query(None), year: Optional[int]=Query(None) | StreamingResponse(stream, media_type='applica | Student, Problem, Submission, Attendance
GET /api/admin/students/{student_id}/detail | admin.py:482 get_student_detail | get_current_super_admin | student_id: str | student, submissions, attendance, codechef | Student, Problem, Submission, Attendance, CodeChefContest, CodeChefParticipation
GET /api/admin/problems | admin.py:558 list_problems | get_current_super_admin | — | List[ProblemResponse] | Student, Problem
POST /api/admin/problems | admin.py:562 add_problem | get_current_super_admin | prob: ProblemCreate | ProblemResponse | Student, Problem
PUT /api/admin/problems/{problem_id} | admin.py:570 update_problem | get_current_super_admin | problem_id: int, prob_data: ProblemCreate | ProblemResponse | Student, Problem
DELETE /api/admin/problems/{problem_id} | admin.py:588 delete_problem | get_current_super_admin | problem_id: int | detail | Student, Problem
POST /api/admin/codechef/contest | admin.py:601 create_codechef_contest | get_current_super_admin | contest_data: CodeChefContestCreate | CodeChefContestResponse | Student, CodeChefContest
POST /api/admin/bulk-email | admin.py:625 send_bulk_email | get_current_super_admin | payload: Dict[str, Any] | success, recipient_count, recipients | Student, Submission, CodeChefContest, CodeChefParticipation
GET /api/admin/reports/dashboard | admin.py:694 get_reports_dashboard | get_current_super_admin | — | total_students, total_problems, leaderboard, topic_solve_rates, codechef_compliance, attendance_trend | Student, Problem, Submission, Attendance, CodeChefContest, CodeChefParticipation
GET /api/admin/scan-admins | admin.py:801 list_scan_admins | get_current_super_admin | — | List[ScanAdminResponse] | Student
POST /api/admin/scan-admins | admin.py:806 create_scan_admin | get_current_super_admin | admin_data: ScanAdminCreate | ScanAdminResponse | Student
DELETE /api/admin/scan-admins/{admin_id} | admin.py:847 delete_scan_admin | get_current_super_admin | admin_id: str | detail | Student
GET /api/admin/super-admins | admin.py:860 list_super_admins | get_current_super_admin | — | List[ScanAdminResponse] | Student
POST /api/admin/super-admins | admin.py:865 create_super_admin | get_current_super_admin | admin_data: ScanAdminCreate | ScanAdminResponse | Student
DELETE /api/admin/super-admins/{admin_id} | admin.py:906 delete_super_admin | get_current_super_admin | admin_id: str | detail | Student
DELETE /api/admin/students/{student_id} | admin.py:922 delete_student | get_current_super_admin | student_id: str | detail | Student
GET /api/admin/feedback | admin.py:935 get_all_feedback | get_current_super_admin | — | result | Student, Feedback
GET /api/admin/feedback/export | admin.py:968 export_feedback | get_current_super_admin | — | StreamingResponse(stream, media_type='applica | Student, Problem, Attendance, Feedback, Event
GET /api/admin/events | admin.py:1070 list_events_admin | get_current_super_admin | — | List[EventResponse] | Student, Event
POST /api/admin/events | admin.py:1075 create_event | get_current_super_admin | event_data: EventCreate | EventResponse | Student, Event
DELETE /api/admin/events/{event_id} | admin.py:1092 delete_event | get_current_super_admin | event_id: str | detail | Student, Event
GET /api/admin/events/{event_id}/registrations | admin.py:1111 get_event_registrations | get_current_super_admin | event_id: str | event_name, registrations_count, students | Student, Submission, Attendance, Event, EventRegistration
GET /api/admin/events/{event_id}/export | admin.py:1162 export_event_registrations | get_current_super_admin | event_id: str | StreamingResponse(stream, media_type='applica | Student, Event, EventRegistration
POST /api/admin/sih/teams | admin.py:1252 create_sih_team_admin | get_current_super_admin | team_data: SIHTeamRegistration | detail, team_id | Student, Event, EventRegistration, SIHTeam, SIHTeamMember
DELETE /api/admin/sih/teams/{team_id} | admin.py:1486 delete_sih_team | get_current_super_admin | team_id: int | detail | Student, Event, EventRegistration, SIHTeam, SIHTeamMember
PUT /api/admin/sih/teams/{team_id} | admin.py:1515 update_sih_team_admin | get_current_super_admin | team_id: int, team_data: SIHTeamRegistration | detail | Student, Event, EventRegistration, SIHTeam, SIHTeamMember
GET /api/admin/sih/teams | admin.py:1665 get_sih_teams | get_current_super_admin | room: str=None | result | Student, SIHTeam
GET /api/admin/sih/analytics | admin.py:1709 get_sih_analytics | get_current_super_admin | — | total_teams, total_students, all_first_year_teams, all_first_year_teams_cap, gender_breakdown, branch_breakdown, year_breakdown | Student, SIHTeam, SIHTeamMember
GET /api/admin/sih/export | admin.py:1752 export_sih_registrations | get_current_super_admin | — | StreamingResponse(stream, media_type='applica | Student, SIHTeam, SIHProblemStatement, SIHPSSelection
GET /api/admin/sih/ps-analytics | admin.py:1876 get_sih_ps_analytics | get_current_super_admin | — | total_teams, confirmed, not_confirmed, ps_distribution | Student, SIHTeam, SIHProblemStatement, SIHPSSelection
GET /api/admin/sih/teams-with-ps | admin.py:1909 get_sih_teams_with_ps | get_current_super_admin | ps_filter: str='all', search: str='', page: int=1, limit: int=20 | total, page, limit, items | Student, SIHTeam, SIHPSSelection
PUT /api/admin/sih/teams/{team_id}/ps | admin.py:1969 admin_override_ps | get_current_super_admin | team_id: int, payload: AdminPSOverrideRequest | detail | Student, Problem, SIHTeam, SIHProblemStatement, SIHPSSelection
DELETE /api/admin/sih/teams/{team_id}/ps | admin.py:2003 delete_team_ps | get_current_super_admin | team_id: int | detail | Student, SIHPSSelection
GET /api/admin/sih/ps-list | admin.py:2018 admin_get_ps_list | get_current_super_admin | search: str='', page: int=1, limit: int=50 | total, items | Student, SIHProblemStatement
GET /api/admin/sih/marks | admin.py:2099 get_sih_marks | get_current_super_admin | — | [_build_score_dict(s, t, n) for s, t, n in no | Student, SIHTeam, SIHJudgingScore
GET /api/admin/sih/marks/{team_id} | admin.py:2115 get_sih_marks_team | get_current_super_admin | team_id: int | _build_score_dict(score, team, norm) / None | Student, SIHTeam, SIHJudgingScore
POST /api/admin/sih/marks | admin.py:2142 upsert_sih_marks | get_current_super_admin | payload: dict | _build_score_dict(score, team, norm) | Student, SIHTeam, SIHJudgingScore
DELETE /api/admin/sih/marks/{team_id} | admin.py:2196 delete_sih_marks | get_current_super_admin | team_id: int | detail | Student
GET /api/admin/sih/export-judging | admin.py:2209 export_sih_judging | get_current_super_admin | room: Optional[str]=None | StreamingResponse(stream, media_type='applica | Student, Problem, SIHTeam, SIHProblemStatement, SIHPSSelection, SIHJudgingScore
GET /api/admin/sih/export-rooms | admin.py:2408 export_sih_rooms | get_current_super_admin | room: Optional[str]=None | StreamingResponse(stream, media_type='applica | Student, SIHTeam, SIHProblemStatement, SIHPSSelection
GET /api/admin/sih/export-leaderboard | admin.py:2535 export_sih_leaderboard | get_current_super_admin | — | StreamingResponse(stream, media_type='applica | Student, Problem, SIHTeam, SIHProblemStatement, SIHPSSelection, SIHJudgingScore
GET /api/admin/sih/export-shortlist | admin.py:2697 export_sih_shortlist | get_current_super_admin | — | StreamingResponse(stream, media_type='applica | Student, SIHTeam, SIHProblemStatement, SIHPSSelection, SIHJudgingScore
GET /api/admin/sih/participants | admin.py:2818 get_sih_participants | get_current_super_admin | — | result | Student, SIHTeam, SIHTeamMember
POST /api/admin/sih/send-participation-email | admin.py:2852 send_sih_participation_email | get_current_super_admin | payload: Optional[SendSIHEmailPayload]=None | success, total_members, sent_count, sent_to, errors, webhook_configured | Student, Feedback, SIHTeamMember
GET /api/admin/sih/feedback | admin.py:2984 get_sih_feedback_admin | get_current_super_admin | — | result | Student, SIHFeedback
POST /api/auth/signup | auth.py:235 signup | handler | student_data: StudentSignUp | Token | Student
POST /api/auth/login | auth.py:294 login | handler | login_data: StudentLogin | Token | Student
GET /api/auth/me | auth.py:320 get_me | oauth2_scheme | — | StudentResponse | Student
POST /api/auth/forgot-password/verify-email | auth.py:386 forgot_password_verify_email | handler | req: ForgotPasswordVerifyEmail | message, reset_token, name | Student
POST /api/auth/forgot-password/reset | auth.py:418 forgot_password_reset | handler | req: ForgotPasswordReset | message | Student
GET /api/dsa/sheet | dsa.py:19 get_dsa_sheet | get_current_user | — | list(topics_data.values()) | Student, Problem, Submission
POST /api/dsa/submit | dsa.py:63 submit_solution | get_current_active_student | sub_data: SubmissionCreate | SubmissionResponse | Student, Problem, Submission
GET /api/dsa/codechef | dsa.py:132 get_codechef_contest | get_current_user | — | contest, participation, is_expired / contest, participation | Student, CodeChefContest, CodeChefParticipation
POST /api/dsa/codechef/submit | dsa.py:166 submit_codechef_participation | get_current_active_student | proof_data: Dict[str, Any] | CodeChefParticipationResponse | Student, CodeChefContest, CodeChefParticipation
GET /api/dsa/dashboard-stats | dsa.py:218 get_dashboard_stats | get_current_user | — | streak, solved_count, total_problems, completion_percentage, difficulty_breakdown, attendance_history, codechef_history | Student, Problem, Submission, Attendance, CodeChefContest, CodeChefParticipation
GET /api/dsa/leaderboard | dsa.py:284 get_leaderboard | handler | — | leaderboard | Student, Submission
GET /api/dsa/students/{student_id}/detail | dsa.py:327 get_public_student_detail | get_current_user | student_id: str | student, submissions | Student, Problem, Submission
POST /api/dsa/feedback | dsa.py:363 submit_feedback | get_current_user | fb_data: FeedbackCreate | success, detail | Student, Feedback
GET /api/dsa/feedback/status | dsa.py:383 get_feedback_status | get_current_user | — | submitted, is_admin | Student, Feedback
GET /api/dsa/certificate | dsa.py:419 get_certificate | get_current_user | request: Request | StreamingResponse(stream, media_type='image/p / ImageFont.load_default() / ImageFont.truetype(path, size) | Student, Submission
GET /api/dsa/verify/{student_id} | dsa.py:588 verify_student_certificate | handler | student_id: str | verified, student_name, student_roll, student_branch, student_year, event_name, date, organization | Student, Submission
GET /api/dsa/events | dsa.py:616 list_events | get_current_user | — | result | Student, Event, EventRegistration
GET /api/dsa/events/my-details | dsa.py:649 get_my_details_for_event | get_current_user | — | id, full_name, college_email, roll_number, phone_number, branch, year, qr_key | Student
GET /api/dsa/events/sih/my-team | dsa.py:665 get_my_sih_team | get_current_user | — | team_id, team_name, room_number, leader, members, is_leader, created_at | Student, SIHTeam, SIHTeamMember
PUT /api/dsa/events/sih/my-team | dsa.py:697 update_my_sih_team | get_current_user | team_data: SIHTeamRegistration | detail | Student, Event, EventRegistration, SIHTeam, SIHTeamMember
POST /api/dsa/events/sih/register | dsa.py:862 register_sih_team | get_current_user | team_data: SIHTeamRegistration | detail | Student, Event, EventRegistration, SIHTeam, SIHTeamMember
POST /api/dsa/events/{event_id}/register | dsa.py:1120 register_event | get_current_user | event_id: str | detail | Student, Event, EventRegistration
GET /api/dsa/profile | dsa.py:1304 get_profile | get_current_user | — | id, name, email, roll_number, phone, branch, year, is_admin, registered_events, streak / name, email, roll_number, is_admin, admin | Student, EventRegistration
PUT /api/dsa/profile | dsa.py:1351 update_profile | get_current_user | data: ProfileUpdate | detail | Student
GET /api/dsa/events/sih/ps-list | dsa.py:1387 get_ps_list | get_current_user | search: str='', page: int=1, limit: int=20 | total, page, limit, items | Student, SIHProblemStatement
GET /api/dsa/events/sih/my-ps | dsa.py:1428 get_my_ps | get_current_user | — | selection | Student, SIHTeamMember, SIHPSSelection
POST /api/dsa/events/sih/ps-select | dsa.py:1462 select_ps | get_current_user | payload: PSSelectRequest | detail, ps_number, title | Student, Problem, SIHTeamMember, SIHProblemStatement, SIHPSSelection
GET /api/dsa/sih/feedback/status | dsa.py:1524 get_sih_feedback_status | get_current_active_student | — | submitted | Student
POST /api/dsa/sih/feedback | dsa.py:1534 submit_sih_feedback | get_current_active_student | payload: dict | success, detail | Student
