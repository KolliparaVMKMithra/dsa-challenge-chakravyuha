// Fields consumed by the UI. These describe JSON responses, not database rows.
export interface Ranking {
  id: string; full_name: string; rank: number; roll_number: string | null;
  branch: string; year: number; solved_count: number; streak: number; last_submission_time: string | null;
}
export interface Member {
  full_name: string; college_email: string; personal_email: string; phone_number: string;
  study_year: number; branch: string; roll_number: string; gender: string;
}
export interface Team {
  leader_name: string;
  id: number; team_name: string; room_number: string | null; created_at: string;
  members: (Member & { is_leader: boolean })[];
}
export interface MyTeam {
  team_name: string; room_number: string | null; created_at: string;
  is_leader: boolean; leader: Member | null; members: Member[];
}
export interface Statement {
  id: number; ps_number: string; title: string;
}
export interface Selection extends Statement {
  organization: string; category: string | null; theme: string | null;
  description: string | null; last_edited_by_admin: boolean; selected_at: string;
}
export interface TeamSelection {
  created_at: string;
  id: number; team_name: string; leader_name: string; ps_selection: Selection | null;
}
export interface Participant {
  branch: string; study_year: number;
  id: number; full_name: string; college_email: string; roll_number: string;
  team_name: string; room_number: string | null; is_leader: boolean;
}
export interface Score {
  [criterion: `j${1 | 2}_${string}`]: number | null;
  team_id: number; team_name: string; room_number: string | null; normalized_score: number;
  raw_total: number; criterion_innovation: number; criterion_presentation_qa: number;
  criterion_problem_understanding: number; criterion_scalability_impact: number;
  criterion_technical_feasibility: number;
}
export interface Registrations {
  event_name: string;
  students: {
    student_id: string; full_name: string; college_email: string; roll_number: string;
    branch: string; year: number; attendance_count: number; attended: boolean;
    problems_solved: number; streak_count: number;
  }[];
}
export interface Admin {
  id: string; college_email: string; full_name: string; phone_number: string; roll_number: string;
}
export interface EventSummary {
  id: number; name: string; description: string; status: string; created_at: string;
}
export interface TeamStats {
  total_students: number; total_teams: number; all_first_year_teams: number;
  branch_breakdown: Record<string, number>; year_breakdown: Record<string, number>;
  gender_breakdown: Record<string, number>;
}
export interface SelectionStats {
  confirmed: number; not_confirmed: number; total_teams: number;
  ps_distribution: { ps_number: string; team_count: number; title: string }[];
}
export interface MailResult {
  success: boolean; errors?: string[]; sent_count?: number; sent_to?: string[];
  total_members?: number; webhook_configured?: boolean;
}
export interface Feedback {
  id: number; student_email: string; student_name: string; submitted_at: string;
  student_branch: string; student_year: number; student_roll: string;
  q1_dsa_difficulty: number;
  q2_dsa_clarity: string;
  q3_time_spent: string;
  q4_solving_mode: string;
  q5_prompting_used: string;
  q6_prompting_effectiveness: number;
  q7_prompt_type: string;
  q8_prompt_challenge: string;
  q9_concept_understanding: number;
  q10_platform_rating: number;
  q11_attendance_experience: string;
  q12_codechef_interest: number;
  q13_future_topics: string;
  q14_prompting_improvement: string;
  q15_general_feedback: string;
}
export interface SihFeedback {
  id: number; student_email: string; student_name: string; submitted_at: string;
  roll_number: string;
  q1_overall_experience: number;
  q2_event_organisation: number;
  q3_judging_fairness: number;
  q4_ps_relevance: string;
  q5_team_collaboration: string;
  q6_mentorship_quality: string;
  q7_venue_facilities: number;
  q8_time_management: string;
  q9_best_part: string;
  q10_improvement: string;
  q11_future_interest: string;
  q12_recommend: string;
  q13_general_feedback: string;
}
