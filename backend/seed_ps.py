"""
Populate sih_problem_statements from the packaged SIH problem workbook.
Run once (idempotent): python -m backend.seed_ps
"""
import sys
import os

# Allow running from repo root
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import openpyxl
from backend.database import SessionLocal
from backend.models import SIHProblemStatement

EXCEL_PATH = os.path.join(os.path.dirname(__file__), "data", "sih-2026", "problem-statements.xlsx")

def seed(db):
    wb = openpyxl.load_workbook(EXCEL_PATH)
    ws = wb.active

    inserted = 0
    skipped  = 0
    errors   = 0

    existing_ids = {row[0] for row in db.query(SIHProblemStatement.ps_id)}
    for row in ws.iter_rows(min_row=2, values_only=True):
        try:
            sno, ps_id_raw, ps_number, title, organization, category, theme, submitted_ideas, deadline, description = row[:10]
            if ps_id_raw is None or ps_number is None:
                continue
            ps_id = int(float(ps_id_raw))
            ps_number = str(ps_number).strip()
            title = str(title).strip() if title else ""
            organization = str(organization).strip() if organization else ""
            category = str(category).strip() if category else None
            theme = str(theme).strip() if theme else None
            description = str(description).strip() if description else None

            # Idempotent: skip if already exists
            if ps_id in existing_ids:
                skipped += 1
                continue
            existing_ids.add(ps_id)
            stmt = SIHProblemStatement(
                ps_id=ps_id,
                ps_number=ps_number,
                title=title,
                organization=organization,
                category=category,
                theme=theme,
                description=description,
            )
            db.add(stmt)
            inserted += 1
        except (TypeError, ValueError) as exc:
            raise ValueError("Invalid SIH problem statement row") from exc

    wb.close()
    print(f"Seeding complete: {inserted} inserted, {skipped} skipped, {errors} errors.")


if __name__ == "__main__":
    with SessionLocal.begin() as session:
        seed(session)
