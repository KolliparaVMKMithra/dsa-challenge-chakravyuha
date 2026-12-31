"""Count matching accounts from an authorized email list supplied on stdin."""
import os
import sys


def main():
    if not os.getenv("DATABASE_URL", "").strip():
        raise SystemExit("Set DATABASE_URL explicitly for this read-only check.")
    emails = {line.strip().lower() for line in sys.stdin if line.strip()}
    if not emails or len(emails) > 500:
        raise SystemExit("Supply 1 to 500 distinct addresses, one per line.")

    from sqlalchemy import distinct, func, select
    from backend.database import SessionLocal
    from backend.models import Student

    normalized = func.lower(Student.college_email)
    with SessionLocal() as db:
        matched = db.scalar(select(func.count(distinct(normalized))).where(normalized.in_(emails)))
        total = db.scalar(select(func.count(Student.id)))
    print(f"Matched {matched} of {len(emails)} addresses. Total accounts: {total}.")


if __name__ == "__main__":
    main()
