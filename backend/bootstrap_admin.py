"""Interactive, first-install-only super administrator provisioning."""
import getpass
import os
import secrets
import sys

from sqlalchemy import func, text
from backend.schemas import ScanAdminCreate


def provision(db, account: ScanAdminCreate):
    from backend.models import Student
    from backend.auth import get_password_hash

    if db.get_bind().dialect.name == "postgresql":
        db.execute(text("LOCK TABLE students IN SHARE ROW EXCLUSIVE MODE"))
    if db.query(Student).filter_by(is_admin=True, admin_role="super").first():
        raise RuntimeError("Super administrator already exists")
    if db.query(Student).filter(
        (func.lower(Student.college_email) == account.college_email.lower()) |
        (func.lower(Student.roll_number) == account.roll_number.lower())
    ).first():
        raise RuntimeError("Choose a new, unique administrator identity")
    if len(account.password) < 16 or len(account.password.encode()) > 72:
        raise ValueError("Use 16 or more characters and at most 72 UTF-8 bytes")
    db.add(Student(full_name=account.full_name, roll_number=account.roll_number,
                   college_email=account.college_email, phone_number=account.phone_number,
                   branch="Administration", year=1, is_admin=True, admin_role="super",
                   password_hash=get_password_hash(account.password), qr_key=secrets.token_hex(32)))
    db.flush()


def main():
    if not sys.stdin.isatty() or not os.getenv("DATABASE_URL", "").strip():
        raise SystemExit("Use an interactive terminal and an explicit DATABASE_URL")
    from backend.database import SessionLocal
    from sqlalchemy.exc import SQLAlchemyError
    try:
        fields = dict(full_name=input("Full name > ").strip(), college_email=input("Verified email > ").strip(),
                      roll_number=input("Unique username > ").strip(), phone_number=input("Phone > ").strip())
        password = getpass.getpass("New password (16+ characters) > ")
        if password != getpass.getpass("Confirm password > "):
            raise SystemExit("Passwords differ")
        account = ScanAdminCreate(**fields, password=password)
        with SessionLocal.begin() as db:
            provision(db, account)
    except (ValueError, SQLAlchemyError, RuntimeError):
        raise SystemExit("Provisioning refused. Check schema, identity, password and existing admins.") from None
    print("First super administrator created.")


if __name__ == "__main__":
    main()
