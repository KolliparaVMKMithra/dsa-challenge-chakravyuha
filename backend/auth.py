import os
import json
import hmac
import secrets
import datetime
from typing import Optional
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
import jwt
import bcrypt
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Student

# Security configurations
SECRET_KEY = os.environ.get("JWT_SECRET_KEY")
if not SECRET_KEY:
    if (os.getenv("DATABASE_URL", "").startswith("postgres") or os.path.exists("/.dockerenv")
            or os.getenv("APP_ENV", "").strip().lower() in {"prod", "production"}):
        raise RuntimeError("Configure JWT_SECRET_KEY before starting the API")
    SECRET_KEY = secrets.token_urlsafe(48)
if len(SECRET_KEY.strip().encode()) < 32:
    raise RuntimeError("JWT_SECRET_KEY must contain at least 32 bytes of random key material")


def session_version(student: Student) -> str:
    state = json.dumps([student.password_hash, student.is_admin, student.admin_role])
    return hmac.digest(SECRET_KEY.encode(), state.encode(), "sha256").hex()

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login", auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    if len(password.encode()) > 72:
        raise HTTPException(422, "Password exceeds 72 UTF-8 bytes")
    pwd_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode("utf-8")

def create_access_token(data: dict, expires_delta: Optional[datetime.timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(request: Request, token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Student:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM], options={"require": ["exp", "sub"]})
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
        
    user = db.query(Student).filter(Student.id == user_id).first()
    if user is None or payload.get("version") != session_version(user):
        raise credentials_exception
    request.scope["audit_role"] = (
        user.admin_role if user.is_admin and user.admin_role in ("super", "attendance")
        else "admin" if user.is_admin else "student"
    )
    return user

def get_current_active_student(current_user: Student = Depends(get_current_user)) -> Student:
    if current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Admin users cannot act as students."
        )
    return current_user

def get_current_attendance_admin(current_user: Student = Depends(get_current_user)) -> Student:
    if not current_user.is_admin or current_user.admin_role not in ["attendance", "super"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Attendance or Super Admin privileges required."
        )
    return current_user

def get_current_super_admin(current_user: Student = Depends(get_current_user)) -> Student:
    if not current_user.is_admin or current_user.admin_role != "super":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Super Admin privileges required."
        )
    return current_user
