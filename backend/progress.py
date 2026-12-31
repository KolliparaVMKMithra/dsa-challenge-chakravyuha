"""Shared active-sheet rules for student, directory and reporting queries."""
import datetime

from sqlalchemy import and_, case, func, select

from backend.models import Problem, Student, Submission


def active_solve():
    return and_(Submission.solved.is_(True), Submission.problem_id.in_(
        select(Problem.id).where(Problem.is_active.is_(True)).correlate(None)
    ))


def current_streak():
    yesterday = datetime.datetime.utcnow().date() - datetime.timedelta(days=1)
    return case((Student.last_active_date >= yesterday, Student.streak_count), else_=0)


def rankings(db):
    return db.query(
        Student.id, Student.full_name, Student.roll_number, Student.branch, Student.year,
        current_streak(), func.count(Submission.id), func.max(Submission.completed_at)
    ).outerjoin(Submission, and_(Student.id == Submission.student_id, active_solve())).filter(
        Student.is_admin.is_(False)
    ).group_by(Student.id).order_by(
        func.count(Submission.id).desc(), current_streak().desc(),
        func.max(Submission.completed_at), Student.full_name, Student.id
    )
