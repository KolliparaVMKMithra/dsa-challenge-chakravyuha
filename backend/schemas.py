import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator
import re

class StudentBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    college_email: EmailStr
    roll_number: Optional[str] = None
    phone_number: str = Field(..., min_length=10, max_length=15)
    branch: str = Field(..., min_length=2, max_length=50)
    year: int = Field(..., ge=1, le=5)

    @field_validator("roll_number")
    @classmethod
    def validate_roll_number(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return None
        v = v.strip().upper()
        # Must start with AV and be alphanumeric
        if len(v) > 50 or not re.match(r"^AV[A-Za-z0-9.]+$", v):
            raise ValueError("Roll number must start with 'AV' and contain only letters, digits, and periods (e.g. AV.SC.U4CSE23233)")
        return v

    @field_validator("college_email")
    @classmethod
    def validate_college_email(cls, v: str) -> str:
        # Relaxed validator to allow personal emails for the 2026 batch
        if len(v) > 100:
            raise ValueError("Email exceeds 100 characters")
        return v

class StudentSignUp(StudentBase):
    password: str = Field(..., min_length=6, max_length=50)

class StudentLogin(BaseModel):
    username: str  # Email or Roll Number
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user_type: str  # "student" or "admin"
    name: str

class StudentResponse(StudentBase):
    # Admin identities use usernames. Keep AV validation on student writes.
    @field_validator("roll_number")
    @classmethod
    def validate_roll_number(cls, v):
        return v

    id: str
    streak_count: int
    last_active_date: Optional[datetime.date] = None
    is_admin: bool
    created_at: datetime.datetime
    qr_key: str

    class Config:
        from_attributes = True

class ProblemBase(BaseModel):
    topic: str = Field(min_length=1, max_length=100)
    title: str = Field(min_length=1, max_length=255)
    difficulty: str  # Easy, Medium, Hard
    leetcode_link: str

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, v: str) -> str:
        normalized = v.capitalize()
        if normalized not in ["Easy", "Medium", "Hard"]:
            raise ValueError("Difficulty must be one of: Easy, Medium, Hard")
        return normalized

class ProblemCreate(ProblemBase):
    leetcode_link: str = Field(max_length=500, pattern=r"^https?://(www\.)?leetcode\.com/problems/[a-zA-Z0-9-]+/?([?#].*)?$")


class ProblemResponse(ProblemBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class SubmissionCreate(BaseModel):
    problem_id: int
    submission_link: str = Field(max_length=500)

    @field_validator("submission_link")
    @classmethod
    def validate_link(cls, v: str) -> str:
        # Enforce strict LeetCode submission URL format:
        # Example: https://leetcode.com/problems/number-of-provinces/submissions/2052683388
        pattern = r"^https?://(www\.)?leetcode\.com/problems/[a-zA-Z0-9-]+/submissions/\d+/?(?:\?.*)?$"
        if not re.match(pattern, v.strip()):
            raise ValueError(
                "Invalid LeetCode submission link. Must be in the format: "
                "https://leetcode.com/problems/problem-name/submissions/submission-id"
            )
        return v.strip()

class SubmissionResponse(BaseModel):
    id: int
    student_id: str
    problem_id: int
    submission_link: str
    solved: bool
    completed_at: datetime.datetime

    class Config:
        from_attributes = True

class AttendanceResponse(BaseModel):
    id: int
    student_id: str
    date: datetime.date
    timestamp: datetime.datetime
    marked_by: str

    class Config:
        from_attributes = True

class CodeChefContestCreate(BaseModel):
    week_number: int = Field(ge=1)
    contest_link: str = Field(max_length=500)
    deadline: datetime.datetime

    @field_validator("deadline")
    @classmethod
    def utc_deadline(cls, v):
        return v.astimezone(datetime.timezone.utc).replace(tzinfo=None) if v.tzinfo else v

    @field_validator("contest_link")
    @classmethod
    def validate_link(cls, v: str) -> str:
        if not (v.startswith("http://") or v.startswith("https://")):
            raise ValueError("Contest link must be a valid URL (start with http:// or https://)")
        return v

class CodeChefContestResponse(BaseModel):
    id: int
    week_number: int
    contest_link: str
    deadline: datetime.datetime

    class Config:
        from_attributes = True

class CodeChefParticipationSubmit(BaseModel):
    contest_id: int
    submission_proof: str

class CodeChefParticipationResponse(BaseModel):
    id: int
    student_id: str
    contest_id: int
    status: str
    submission_proof: Optional[str] = None
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class ScanAdminCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    college_email: EmailStr
    roll_number: str = Field(max_length=50)
    phone_number: str = Field(..., min_length=10, max_length=15)
    password: str = Field(..., min_length=6)

    @field_validator("roll_number")
    @classmethod
    def validate_roll_number(cls, v: str) -> str:
        if not re.match(r"^[A-Za-z0-9._-]+$", v):
            raise ValueError("Roll number / Username must contain only letters, digits, periods, underscores, or hyphens (e.g. medha)")
        return v

class ScanAdminResponse(BaseModel):
    id: str
    full_name: str
    college_email: EmailStr
    roll_number: str
    phone_number: str
    created_at: datetime.datetime

    @field_validator("roll_number", mode="before")
    @classmethod
    def format_optional_roll_number(cls, value: Optional[str]) -> str:
        """Promoted accounts may lack a roll number. Keep the directory field a string."""
        return "" if value is None else value

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    q1_dsa_difficulty: int = Field(..., ge=1, le=5)
    q2_dsa_clarity: str = Field(..., min_length=1, max_length=100)
    q3_time_spent: str = Field(..., min_length=1, max_length=100)
    q4_solving_mode: str = Field(..., min_length=1, max_length=100)
    q5_prompting_used: str = Field(..., min_length=1, max_length=100)
    q6_prompting_effectiveness: int = Field(..., ge=1, le=5)
    q7_prompt_type: str = Field(..., min_length=1, max_length=100)
    q8_prompt_challenge: str = Field(..., min_length=1, max_length=1000)
    q9_concept_understanding: int = Field(..., ge=1, le=5)
    q10_platform_rating: int = Field(..., ge=1, le=5)
    q11_attendance_experience: str = Field(..., min_length=1, max_length=100)
    q12_codechef_interest: int = Field(..., ge=1, le=5)
    q13_future_topics: str = Field(..., min_length=1, max_length=1000)
    q14_prompting_improvement: str = Field(..., min_length=1, max_length=100)
    q15_general_feedback: str = Field(..., min_length=1, max_length=1000)

class FeedbackResponse(FeedbackCreate):
    id: int
    student_id: str
    submitted_at: datetime.datetime

    class Config:
        from_attributes = True

class EventCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=2, max_length=1000)
    status: str = Field("active", pattern="^(active|upcoming|completed)$")

class EventResponse(EventCreate):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class SIHTeamMemberCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    college_email: EmailStr = Field(max_length=100)
    personal_email: EmailStr = Field(max_length=100)
    phone_number: str = Field(..., min_length=10, max_length=20)
    study_year: int = Field(..., ge=1, le=4)
    branch: str = Field(..., pattern="^(CSE|CSE-AI|CCE|ECE|Quantum|AIDS)$")
    roll_number: str = Field(..., min_length=2, max_length=50)
    gender: str = Field(..., pattern="^(Woman|Man)$")

    class Config:
        from_attributes = True

class SIHTeamRegistration(BaseModel):
    team_name: str = Field(..., min_length=2, max_length=100)
    leader: SIHTeamMemberCreate
    members: list[SIHTeamMemberCreate]
    room_number: Optional[str] = Field(None, max_length=20)

    @field_validator("members")
    @classmethod
    def unique_members(cls, members, info):
        people = members + ([info.data["leader"]] if "leader" in info.data else [])
        seen = set()
        for person in people:
            addresses = {person.college_email.strip().lower(), person.personal_email.strip().lower()}
            if addresses & seen:
                raise ValueError("Each person must use distinct email addresses")
            seen.update(addresses)
        return members

    class Config:
        from_attributes = True


class ForgotPasswordVerifyEmail(BaseModel):
    email: EmailStr


class ForgotPasswordReset(BaseModel):
    reset_token: str
    new_password: str = Field(min_length=6, max_length=50)


# ── PS Selection Schemas ──────────────────────────────────────────────────────

class PSSelectRequest(BaseModel):
    """Team leader submits a PS selection."""
    problem_statement_id: int

class AdminPSOverrideRequest(BaseModel):
    """Admin overrides a team's PS selection."""
    problem_statement_id: int


class SendSIHEmailPayload(BaseModel):
    """Payload to send SIH participation emails to all or specific members."""
    member_ids: Optional[List[int]] = None
    emails: Optional[List[str]] = None
