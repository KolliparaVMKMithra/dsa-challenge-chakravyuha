import datetime
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from backend.database import engine, Base
from backend.models import Student, Problem, CodeChefContest, Feedback, Event, EventRegistration, SIHTeam, SIHTeamMember, SIHProblemStatement, SIHPSSelection, SIHJudgingScore
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from backend.routes import auth, dsa, admin

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI application
app = FastAPI(
    title="Chakravyuha DSA Challenge API",
    description="Backend API for Chakravyuha's Daily DSA Challenge Platform",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(IntegrityError)
async def conflicting_write(request, exc):
    return JSONResponse(status_code=409, content={"detail": "Record conflict. Refresh and try again."})


# Register routers
app.include_router(auth.router)
app.include_router(dsa.router)
app.include_router(admin.router)

# Sample problems data to seed the database
SEED_PROBLEMS = [
    # Session 1: Arrays (Beginner)
    # Traversal / Max Element
    {"topic": "Arrays", "title": "Third Maximum Number (Traversal - Max Element)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/third-maximum-number/"},
    {"topic": "Arrays", "title": "Largest Number At Least Twice of Others (Traversal - Max Element)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/largest-number-at-least-twice-of-others/"},
    # Two Pointers
    {"topic": "Arrays", "title": "Move Zeroes (Two Pointers)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/move-zeroes/"},
    {"topic": "Arrays", "title": "Squares of a Sorted Array (Two Pointers)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/squares-of-a-sorted-array/"},
    # Sliding Window
    {"topic": "Arrays", "title": "Maximum Average Subarray I (Sliding Window - Max Sum Subarray of Size K)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/maximum-average-subarray-i/"},
    {"topic": "Arrays", "title": "Defuse the Bomb (Sliding Window)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/defuse-the-bomb/"},
    # Prefix Sum
    {"topic": "Arrays", "title": "Range Sum Query - Immutable (Prefix Sum)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/range-sum-query-immutable/"},
    {"topic": "Arrays", "title": "Find Pivot Index (Prefix Sum)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/find-pivot-index/"},

    # Session 2: Strings (Beginner)
    # Traversal / Vowel Counting
    {"topic": "Strings", "title": "Count the Number of Vowel Strings in Range (Traversal)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/count-the-number-of-vowel-strings-in-range/"},
    {"topic": "Strings", "title": "Determine if String Halves Are Alike (Traversal)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/determine-if-string-halves-are-alike/"},
    # Two Pointers
    {"topic": "Strings", "title": "Reverse String (Two Pointers)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/reverse-string/"},
    {"topic": "Strings", "title": "Valid Palindrome (Two Pointers)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/valid-palindrome/"},
    # Hashing / Char Frequency
    {"topic": "Strings", "title": "Valid Anagram (Hashing)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/valid-anagram/"},
    {"topic": "Strings", "title": "First Unique Character in a String (Hashing)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/first-unique-character-in-a-string/"},
    # Sliding Window
    {"topic": "Strings", "title": "Longest Substring Without Repeating Characters (Sliding Window)", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/longest-substring-without-repeating-characters/"},

    # Session 3: Linked List (Beginner)
    # Traversal
    {"topic": "Linked List", "title": "Convert Binary Number in a Linked List to Integer (Traversal)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/convert-binary-number-in-a-linked-list-to-integer/"},
    {"topic": "Linked List", "title": "Remove Linked List Elements (Traversal)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/remove-linked-list-elements/"},
    # Reverse Linked List
    {"topic": "Linked List", "title": "Reverse Linked List (Pattern: Reverse)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/reverse-linked-list/"},
    {"topic": "Linked List", "title": "Palindrome Linked List (Pattern: Reverse)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/palindrome-linked-list/"},
    # Slow & Fast Pointer
    {"topic": "Linked List", "title": "Middle of the Linked List (Slow & Fast Pointer)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/middle-of-the-linked-list/"},
    {"topic": "Linked List", "title": "Linked List Cycle (Slow & Fast Pointer - Cycle Detection)", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/linked-list-cycle/"},
    # Dummy Node
    {"topic": "Linked List", "title": "Remove Nth Node From End of List (Dummy Node)", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/"},

    # Stacks & Queues (6 problems)
    {"topic": "Stacks/Queues", "title": "Valid Parentheses", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/valid-parentheses/"},
    {"topic": "Stacks/Queues", "title": "Implement Queue using Stacks", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/implement-queue-using-stacks/"},
    {"topic": "Stacks/Queues", "title": "Min Stack", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/min-stack/"},
    {"topic": "Stacks/Queues", "title": "Evaluate Reverse Polish Notation", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/evaluate-reverse-polish-notation/"},
    {"topic": "Stacks/Queues", "title": "Daily Temperatures", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/daily-temperatures/"},
    {"topic": "Stacks/Queues", "title": "Largest Rectangle in Histogram", "difficulty": "Hard", "leetcode_link": "https://leetcode.com/problems/largest-rectangle-in-histogram/"},

    # Trees (6 problems)
    {"topic": "Trees", "title": "Invert Binary Tree", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/invert-binary-tree/"},
    {"topic": "Trees", "title": "Maximum Depth of Binary Tree", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/maximum-depth-of-binary-tree/"},
    {"topic": "Trees", "title": "Same Tree", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/same-tree/"},
    {"topic": "Trees", "title": "Binary Tree Level Order Traversal", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/binary-tree-level-order-traversal/"},
    {"topic": "Trees", "title": "Validate Binary Search Tree", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/validate-binary-search-tree/"},
    {"topic": "Trees", "title": "Binary Tree Maximum Path Sum", "difficulty": "Hard", "leetcode_link": "https://leetcode.com/problems/binary-tree-maximum-path-sum/"},

    # Graphs (6 problems)
    {"topic": "Graphs", "title": "Find Center of Star Graph", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/find-center-of-star-graph/"},
    {"topic": "Graphs", "title": "Island Perimeter", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/island-perimeter/"},
    {"topic": "Graphs", "title": "Find if Path Exists in Graph", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/find-if-path-exists-in-graph/"},
    {"topic": "Graphs", "title": "Number of Islands", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/number-of-islands/"},
    {"topic": "Graphs", "title": "Clone Graph", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/clone-graph/"},
    {"topic": "Graphs", "title": "Alien Dictionary", "difficulty": "Hard", "leetcode_link": "https://leetcode.com/problems/alien-dictionary/"},

    # Dynamic Programming (6 problems)
    {"topic": "DP", "title": "Climbing Stairs", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/climbing-stairs/"},
    {"topic": "DP", "title": "Min Cost Climbing Stairs", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/min-cost-climbing-stairs/"},
    {"topic": "DP", "title": "Divisor Game", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/divisor-game/"},
    {"topic": "DP", "title": "House Robber", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/house-robber/"},
    {"topic": "DP", "title": "Longest Increasing Subsequence", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/longest-increasing-subsequence/"},
    {"topic": "DP", "title": "Edit Distance", "difficulty": "Hard", "leetcode_link": "https://leetcode.com/problems/edit-distance/"},

    # Greedy (6 problems)
    {"topic": "Greedy", "title": "Assign Cookies", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/assign-cookies/"},
    {"topic": "Greedy", "title": "Lemonade Change", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/lemonade-change/"},
    {"topic": "Greedy", "title": "Array Partition", "difficulty": "Easy", "leetcode_link": "https://leetcode.com/problems/array-partition/"},
    {"topic": "Greedy", "title": "Jump Game", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/jump-game/"},
    {"topic": "Greedy", "title": "Gas Station", "difficulty": "Medium", "leetcode_link": "https://leetcode.com/problems/gas-station/"},
    {"topic": "Greedy", "title": "Candy", "difficulty": "Hard", "leetcode_link": "https://leetcode.com/problems/candy/"}
]

@app.on_event("startup")
def startup_db_init():
    """Initialize tables and seed the catalog for a fresh installation."""
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Run migration: drop NOT NULL on roll_number
    if engine.name == 'postgresql':
        try:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE students ALTER COLUMN roll_number DROP NOT NULL;"))
                conn.commit()
                logger.info("Successfully dropped NOT NULL constraint on students.roll_number.")
        except Exception as e:
            logger.warning(f"Failed to drop NOT NULL constraint on roll_number (this is normal if already dropped): {e}")

        # Run migration: alter description column to TEXT in sih_problem_statements
        try:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE sih_problem_statements ALTER COLUMN description TYPE TEXT;"))
                conn.commit()
                logger.info("Successfully altered sih_problem_statements.description column type to TEXT.")
        except Exception as e:
            logger.warning(f"Failed to alter sih_problem_statements.description (this is normal if already TEXT): {e}")
            
    if engine.name == 'sqlite':
        try:
            from sqlalchemy import inspect
            inspector = inspect(engine)
            columns = inspector.get_columns('students')
            roll_col = next((c for c in columns if c['name'] == 'roll_number'), None)
            if roll_col and not roll_col.get('nullable', True):
                logger.info("sqlite: roll_number is NOT NULL. Performing SQLite schema migration to allow NULL values...")
                with engine.begin() as conn:
                    conn.execute(text("PRAGMA foreign_keys=OFF;"))
                    conn.execute(text("ALTER TABLE students RENAME TO students_old;"))
                    
                    # Create new table using metadata
                    Base.metadata.tables['students'].create(bind=conn)
                    
                    # Copy old records
                    columns_names = [c['name'] for c in columns]
                    columns_str = ", ".join(columns_names)
                    conn.execute(text(f"INSERT INTO students ({columns_str}) SELECT {columns_str} FROM students_old;"))
                    
                    conn.execute(text("DROP TABLE students_old;"))
                    conn.execute(text("PRAGMA foreign_keys=ON;"))
                logger.info("sqlite: Successfully migrated students table to allow NULL roll_number.")
        except Exception as e:
            logger.warning(f"Failed to migrate SQLite schema for roll_number: {e}")

    # Run migration: add attended columns to event_registrations
    try:
        from sqlalchemy import inspect
        inspector = inspect(engine)
        columns = [c['name'] for c in inspector.get_columns('event_registrations')]
        if 'attended' not in columns:
            logger.info("Adding 'attended' columns to event_registrations table...")
            with engine.begin() as conn:
                if engine.name == 'sqlite':
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attended BOOLEAN NOT NULL DEFAULT 0;"))
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attended_at DATETIME;"))
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attendance_marked_by VARCHAR(100);"))
                else:  # postgresql
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attended BOOLEAN NOT NULL DEFAULT FALSE;"))
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attended_at TIMESTAMP;"))
                    conn.execute(text("ALTER TABLE event_registrations ADD COLUMN attendance_marked_by VARCHAR(100);"))
            logger.info("Successfully added 'attended' columns to event_registrations.")
    except Exception as e:
        logger.warning(f"Failed to check or apply event_registrations migration: {e}")

    # Run migration: add room_number column to sih_teams
    try:
        from sqlalchemy import inspect
        inspector = inspect(engine)
        sih_cols = [c['name'] for c in inspector.get_columns('sih_teams')]
        if 'room_number' not in sih_cols:
            logger.info("Adding 'room_number' column to sih_teams table...")
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE sih_teams ADD COLUMN room_number VARCHAR(20);"))
            logger.info("Successfully added 'room_number' column to sih_teams.")
    except Exception as e:
        logger.warning(f"Failed to add room_number to sih_teams (may already exist): {e}")

    # Run migration: create sih_judging_scores and sih_feedback tables
    try:
        with engine.begin() as conn:
            Base.metadata.tables['sih_judging_scores'].create(bind=conn, checkfirst=True)
        logger.info("sih_judging_scores table ensured.")
    except Exception as e:
        logger.warning(f"Failed to create sih_judging_scores table: {e}")

    try:
        with engine.begin() as conn:
            Base.metadata.tables['sih_feedback'].create(bind=conn, checkfirst=True)
        logger.info("sih_feedback table ensured.")
    except Exception as e:
        logger.warning(f"Failed to create sih_feedback table: {e}")

    from backend.database import SessionLocal
    db = SessionLocal()
    try:
        # Seed fresh installations only. Replaying the workbook on every
        # restart previously undid administrative edits and deletions.
        if not db.query(Problem).first() and not db.query(Student).first():
            db.add_all(Problem(**row) for row in SEED_PROBLEMS)
            db.commit()

        fresh_events = not db.query(Event).first() and not db.query(Student).first()
        yukti_event = db.query(Event).filter(Event.name.like("%YUKTI%")).first()
        if fresh_events and not yukti_event:
            yukti_event = Event(
                name="YUKTI - DSA & Prompt Engineering Challenge",
                description="The ultimate battlefield to master Data Structures & Algorithms with generative AI prompting assistance.",
                status="active"
            )
            db.add(yukti_event)
            db.commit()
            db.refresh(yukti_event)

        sih_event = db.query(Event).filter(Event.name.like("%Smart India Hackathon%")).first()
        if fresh_events and not sih_event:
            sih_event = Event(
                name="Smart India Hackathon 2026 Internal Hackathon",
                description="Chakravyuha Club's internal hackathon to select and nominate teams for SIH 2026.",
                status="active"
            )
            db.add(sih_event)
            db.commit()
            db.refresh(sih_event)

        orientation_event = db.query(Event).filter(Event.name.like("%SIH 2026 Orientation%")).first()
        if fresh_events and not orientation_event:
            orientation_event = Event(
                name="SIH 2026 Orientation for 1st Years",
                description="Exclusive orientation session for 1st year students — learn about Smart India Hackathon 2026, team building, problem statement selection, and Chakravyuha's mentorship programme. Only open to 1st year students.|year_restricted:1",
                status="upcoming"
            )
            db.add(orientation_event)
            db.commit()
            db.refresh(orientation_event)

        # Seed SIH Problem Statements on startup automatically
        try:
            logger.info("Automatically seeding SIH 2026 Problem Statements on startup...")
            from backend.seed_ps import seed as seed_sih_problem_statements
            seed_sih_problem_statements()
        except Exception as ps_err:
            logger.error(f"Error automatically seeding SIH problem statements: {ps_err}")
            
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
    finally:
        db.close()

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "time": datetime.datetime.utcnow()}
