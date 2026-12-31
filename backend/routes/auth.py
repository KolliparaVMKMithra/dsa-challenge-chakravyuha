from html import escape
from urllib.parse import urlsplit
import uuid
from backend.limits import MinuteQuota
import base64
import io
import os
import time
import hmac
import jwt
import requests
from threading import Lock
import logging
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func
import qrcode
from backend.database import get_db
from backend.progress import current_streak
from backend.models import Student
from backend.schemas import StudentSignUp, StudentLogin, Token, StudentResponse, ForgotPasswordVerifyEmail, ForgotPasswordReset
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user, session_version, SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/api/auth", tags=["auth"])
logger = logging.getLogger(__name__)
login_quota = MinuteQuota("LOGIN_PER_MINUTE", 12)
signup_quota = MinuteQuota("SIGNUP_PER_MINUTE", 5)
reset_quota = MinuteQuota("RESET_PER_MINUTE", 240)
missing_account_hash = get_password_hash(uuid.uuid4().hex)

def generate_qr_base64(data: str) -> str:
    """Generates a QR code image as a base64 encoded string."""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"

def trigger_power_automate_signup_webhook(student: Student):
    """Triggers the Power Automate webhook for successful signup, if configured.
    Sends a premium HTML welcome email with QR code and battlefield credentials.
    This fires ONLY on first registration — the signup route itself prevents duplicates.
    """
    webhook_url = os.environ.get("POWER_AUTOMATE_SIGNUP_WEBHOOK_URL")
    if not webhook_url or not webhook_url.startswith("https://"):
        return
    qr_image_url = generate_qr_base64(student.qr_key)
    roll = student.roll_number or "N/A"
    
    # ── Premium HTML Email Body ──────────────────────────────────────────
    html_body = f"""
<div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;max-width:620px;margin:0 auto;background:#0a0908;border:1px solid #c5a059;border-radius:12px;overflow:hidden;">

  <!-- ═══ HEADER BANNER ═══ -->
  <div style="background:linear-gradient(135deg,#1a1508 0%,#0a0908 50%,#1a1508 100%);padding:40px 30px 30px;text-align:center;border-bottom:2px solid #d4af37;">
    <div style="width:60px;height:60px;margin:0 auto 16px;border:2px solid #d4af37;border-radius:50%;line-height:60px;font-size:28px;">🛡️</div>
    <h1 style="color:#d4af37;text-transform:uppercase;letter-spacing:4px;font-family:Georgia,serif;font-size:32px;margin:0 0 4px;">CHAKRAVYUHA</h1>
    <p style="font-size:10px;text-transform:uppercase;color:#8c7030;letter-spacing:5px;margin:0;">Amrita Vishwa Vidyapeetham &bull; Amaravati</p>
  </div>

  <!-- ═══ WELCOME SECTION ═══ -->
  <div style="padding:35px 30px 10px;">
    <p style="font-size:13px;color:#d4af37;text-transform:uppercase;letter-spacing:3px;font-weight:bold;margin:0 0 12px;">⚔️ Warrior Inducted</p>
    <h2 style="font-size:24px;color:#ffffff;margin:0 0 20px;font-weight:700;line-height:1.3;">
      Welcome to the Arena, <span style="color:#d4af37;">{escape(str(student.full_name))}</span>!
    </h2>
    <p style="font-size:15px;color:#d4d4d8;line-height:1.8;margin:0 0 8px;">
      You have just entered <strong style="color:#f6e05e;">Amrita's leading tech club</strong>. Your winning era starts <em>right now</em>.
    </p>
    <p style="font-size:14px;color:#a1a1aa;line-height:1.7;margin:0 0 25px;">
      From weekly algorithmic battles to national hackathon campaigns, you are now part of an elite network of competitive programmers, builders, and innovators. The battlefield awaits your brilliance.
    </p>
  </div>

  <!-- ═══ CREDENTIALS CARD ═══ -->
  <div style="margin:0 30px 30px;background:linear-gradient(135deg,#1c1917,#151310);border:1px solid rgba(212,175,55,0.25);border-radius:10px;overflow:hidden;">
    <div style="background:rgba(212,175,55,0.08);padding:12px 20px;border-bottom:1px solid rgba(212,175,55,0.15);">
      <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:3px;color:#d4af37;font-weight:800;">🔐 Your Battlefield Credentials</p>
    </div>
    <div style="padding:20px;">
      <table style="width:100%;font-size:14px;color:#e4e4e7;border-collapse:collapse;">
        <tr>
          <td style="padding:8px 0;font-weight:700;width:140px;color:#c5a059;vertical-align:top;">Full Name</td>
          <td style="padding:8px 0;color:#ffffff;font-weight:600;">{escape(str(student.full_name))}</td>
        </tr>
        <tr><td colspan="2" style="border-bottom:1px solid rgba(212,175,55,0.08);"></td></tr>
        <tr>
          <td style="padding:8px 0;font-weight:700;color:#c5a059;vertical-align:top;">Roll Number</td>
          <td style="padding:8px 0;font-family:'Courier New',monospace;letter-spacing:1px;">{escape(str(roll))}</td>
        </tr>
        <tr><td colspan="2" style="border-bottom:1px solid rgba(212,175,55,0.08);"></td></tr>
        <tr>
          <td style="padding:8px 0;font-weight:700;color:#c5a059;vertical-align:top;">Email</td>
          <td style="padding:8px 0;">{escape(str(student.college_email))}</td>
        </tr>
        <tr><td colspan="2" style="border-bottom:1px solid rgba(212,175,55,0.08);"></td></tr>
        <tr>
          <td style="padding:8px 0;font-weight:700;color:#c5a059;vertical-align:top;">Warrior Key</td>
          <td style="padding:8px 0;font-family:'Courier New',monospace;color:#38bdf8;font-weight:700;letter-spacing:0.5px;">{escape(str(student.qr_key))}</td>
        </tr>
      </table>
    </div>
  </div>

  <!-- ═══ QR CODE SHOWCASE ═══ -->
  <div style="text-align:center;padding:0 30px 35px;">
    <p style="font-size:11px;text-transform:uppercase;letter-spacing:3px;color:#d4af37;font-weight:700;margin:0 0 6px;">Your Permanent Attendance QR</p>
    <p style="font-size:12px;color:#71717a;margin:0 0 20px;">Present this at the battlefield scanner every day</p>
    <div style="display:inline-block;padding:16px;background:#ffffff;border:3px solid #d4af37;border-radius:12px;box-shadow:0 8px 30px rgba(212,175,55,0.15);">
      <img src="{qr_image_url}" alt="Warrior QR Code" style="width:180px;height:180px;display:block;" />
    </div>
  </div>

  <!-- ═══ WHAT AWAITS YOU ═══ -->
  <div style="margin:0 30px 30px;background:rgba(212,175,55,0.04);border:1px solid rgba(212,175,55,0.12);border-radius:10px;padding:24px;">
    <p style="font-size:11px;text-transform:uppercase;letter-spacing:3px;color:#d4af37;font-weight:800;margin:0 0 16px;">⚡ What Awaits You</p>
    <table style="width:100%;font-size:13px;color:#d4d4d8;border-collapse:collapse;">
      <tr>
        <td style="padding:6px 12px 6px 0;vertical-align:top;width:30px;font-size:18px;">🏆</td>
        <td style="padding:6px 0;"><strong style="color:#fff;">Weekly DSA Challenges</strong> — Sharpen your skills with curated problem sheets across all difficulty levels</td>
      </tr>
      <tr>
        <td style="padding:6px 12px 6px 0;vertical-align:top;font-size:18px;">💻</td>
        <td style="padding:6px 0;"><strong style="color:#fff;">CodeChef Contests</strong> — Compete in rated programming contests and climb the leaderboard</td>
      </tr>
      <tr>
        <td style="padding:6px 12px 6px 0;vertical-align:top;font-size:18px;">🚀</td>
        <td style="padding:6px 0;"><strong style="color:#fff;">National Hackathons</strong> — Represent Amrita in prestigious tech competitions nationwide</td>
      </tr>
      <tr>
        <td style="padding:6px 12px 6px 0;vertical-align:top;font-size:18px;">🎯</td>
        <td style="padding:6px 0;"><strong style="color:#fff;">Streak Rewards</strong> — Maintain daily consistency and earn recognition on the elite leaderboard</td>
      </tr>
    </table>
  </div>

  <!-- ═══ CTA FOOTER ═══ -->
  <div style="text-align:center;padding:25px 30px 35px;">
    <p style="font-size:16px;color:#ffffff;font-weight:700;margin:0 0 6px;">The battlefield is live. Your era begins now.</p>
    <p style="font-size:12px;color:#71717a;margin:0 0 24px;">Login to your dashboard and start conquering challenges today.</p>
    <div style="border-top:1px solid rgba(212,175,55,0.15);padding-top:20px;margin-top:10px;">
      <p style="font-size:10px;color:#52525b;text-transform:uppercase;letter-spacing:2px;margin:0;">Chakravyuha &bull; Official Coding &amp; DSA Club of Amrita &bull; Amaravati</p>
    </div>
  </div>

</div>
"""

    email_subject = "⚔️ Welcome to Chakravyuha — Your Winning Era Starts Now, Warrior!"
    
    payload = {
        "email": student.college_email,
        "full_name": student.full_name,
        "roll_number": roll,
        "qr_key": student.qr_key,
        "qr_image_url": qr_image_url,
        "subject": email_subject,
        "html_body": html_body
    }
    
    try:
        res = requests.post(webhook_url, json=payload, timeout=10, allow_redirects=False)
        logger.info(f"Power Automate signup webhook triggered: status_code={res.status_code}")
    except requests.RequestException:
        logger.error("Failed to trigger signup webhook")

@router.post("/signup", response_model=Token)
def signup(student_data: StudentSignUp, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    signup_quota.check(student_data.college_email)
    # Check if email or roll number already exists
    existing_email = db.query(Student).filter(func.lower(Student.college_email) == func.lower(student_data.college_email)).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="College email already registered"
        )
    
    if student_data.roll_number:
        existing_roll = db.query(Student).filter(func.lower(Student.roll_number) == func.lower(student_data.roll_number)).first()
        if existing_roll:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Roll number already registered"
            )
    
    # Random, opaque QR identifiers fit the database even for long emails.
    qr_key = f"CHAKRA-{uuid.uuid4().hex.upper()}"
    hashed_password = get_password_hash(student_data.password)
    
    new_student = Student(
        full_name=student_data.full_name,
        college_email=student_data.college_email.lower(),
        roll_number=student_data.roll_number.upper() if student_data.roll_number else None,
        phone_number=student_data.phone_number,
        branch=student_data.branch,
        year=student_data.year,
        password_hash=hashed_password,
        qr_key=qr_key,
        streak_count=0,
        is_admin=False
    )
    
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    
    # Trigger Power Automate webhook in the background
    background_tasks.add_task(trigger_power_automate_signup_webhook, new_student)
    
    # Generate JWT
    access_token = create_access_token(data={"sub": new_student.id, "version": session_version(new_student)})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": "student",
        "name": new_student.full_name
    }

@router.post("/login", response_model=Token)
def login(login_data: StudentLogin, db: Session = Depends(get_db)):
    login_quota.check(login_data.username)
    # Check email or roll number
    student = db.query(Student).filter(
        (func.lower(Student.college_email) == func.lower(login_data.username)) | 
        (func.lower(Student.roll_number) == func.lower(login_data.username))
    ).first()
    
    valid = verify_password(login_data.password, student.password_hash if student else missing_account_hash)
    if not student or not valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Verify your email/roll number and password."
        )
    
    # Generate JWT
    access_token = create_access_token(data={"sub": student.id, "version": session_version(student)})
    user_type = "student"
    if student.is_admin:
        user_type = "super_admin" if student.admin_role == "super" else "attendance_admin"
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": user_type,
        "name": student.full_name
    }

@router.get("/me", response_model=StudentResponse)
def get_me(user: Student = Depends(get_current_user), db: Session = Depends(get_db)):
    response = StudentResponse.model_validate(user)
    response.streak_count = db.query(current_streak()).filter(Student.id == user.id).scalar()
    return response


# Bind recovery to both the current credential and address. The audience
# isolates these messages from bearer sessions even with a shared secret.
_RESET_KEY = os.getenv("RESET_TOKEN_SECRET")
if _RESET_KEY and (len(_RESET_KEY.strip().encode()) < 32 or _RESET_KEY == SECRET_KEY):
    raise RuntimeError("Configure an independent RESET_TOKEN_SECRET of at least 32 bytes")
_recent = {}
_lock = Lock()


def deliver_reset(url: str, email: str, token: str):
    try:
        response = requests.post(url, json={
            "email": email,
            "subject": "Chakravyuha password reset",
            "html_body": f"Paste this code into the reset form within 15 minutes.<br><code>{token}</code>",
        }, timeout=10, allow_redirects=False)
        if not 200 <= response.status_code < 300:
            logger.error("Reset delivery rejected")
    except requests.RequestException:
        logger.error("Reset delivery unavailable")


@router.post("/forgot-password/verify-email")
def forgot_password_verify_email(req: ForgotPasswordVerifyEmail, background_tasks: BackgroundTasks,
                                 db: Session = Depends(get_db)):
    url = os.getenv("POWER_AUTOMATE_RESET_WEBHOOK_URL", "")
    try:
        parsed = urlsplit(url)
        valid = (parsed.scheme == "https" and parsed.hostname and parsed.username is None
                 and not parsed.fragment and parsed.port != 0 and not any(c.isspace() for c in url))
    except ValueError:
        valid = False
    if not valid or not _RESET_KEY:
        raise HTTPException(503, "Password recovery is unavailable. Contact the club administrator.")
    email = req.email.strip().lower()
    result = {"message": "If the account exists, check your inbox for a reset code."}
    now = int(time.time())
    with _lock:
        for key in list(_recent):
            if _recent[key] <= now:
                del _recent[key]
        if email in _recent:
            return result
        if len(_recent) >= 500:
            raise HTTPException(429, "Please try again later.")
        _recent[email] = now + 60
    student = db.query(Student).filter(func.lower(Student.college_email) == email).first()
    if student:
        token = jwt.encode({"sub": student.id, "aud": "recovery", "exp": now + 900,
                            "version": session_version(student), "email": student.college_email},
                           _RESET_KEY, algorithm=ALGORITHM)
        background_tasks.add_task(deliver_reset, url, student.college_email, token)
    return result


@router.post("/forgot-password/reset")
def forgot_password_reset(req: ForgotPasswordReset, db: Session = Depends(get_db)):
    reset_quota.check("reset")
    if not _RESET_KEY:
        raise HTTPException(503, "Password recovery is unavailable. Contact the club administrator.")
    invalid = HTTPException(400, "Invalid or expired reset code.")
    try:
        claims = jwt.decode(req.reset_token.strip(), _RESET_KEY, algorithms=[ALGORITHM],
                            audience="recovery", options={"require": ["exp", "sub", "email", "version"]})
    except jwt.PyJWTError:
        raise invalid
    student = db.get(Student, claims["sub"])
    if not student or not hmac.compare_digest(session_version(student), claims["version"]):
        raise invalid
    # Concurrent attempts must match the original hash at write time.
    changed = db.query(Student).filter(
        Student.id == student.id, Student.password_hash == student.password_hash,
        Student.college_email == claims["email"]
    ).update({"password_hash": get_password_hash(req.new_password)}, synchronize_session=False)
    if not changed:
        raise invalid
    db.commit()
    return {"message": "Password updated successfully. You can now log in with your new password."}
