import datetime
import os
from fastapi.exceptions import RequestValidationError
from backend.http_policy import RequestPolicy
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from backend.database import engine, Base
from backend.models import Problem, Event
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from backend.routes import auth, dsa, admin

# Initialize FastAPI application
app = FastAPI(
    title="Chakravyuha DSA Challenge API",
    description="Backend API for Chakravyuha's Daily DSA Challenge Platform",
    version="1.0.0"
)

origins = [item.strip() for item in os.getenv(
    "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",") if item.strip()]
if any("*" in origin or not origin.startswith(("https://", "http://localhost:", "http://127.0.0.1:"))
       for origin in origins):
    raise RuntimeError("Use explicit HTTPS or local development origins")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["Authorization", "Content-Type"],
)
app.add_middleware(RequestPolicy)


@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    # Preserve FastAPI's field-error list without echoing input, context or custom messages.
    hints = {
        "missing": "Field required",
        "json_invalid": "Invalid JSON",
        "string_too_short": "Value is too short",
        "string_too_long": "Value is too long",
        "int_parsing": "Enter a whole number",
        "greater_than_equal": "Value is below the minimum",
        "less_than_equal": "Value exceeds the maximum",
    }
    detail = [
        {"loc": error["loc"], "type": error["type"],
         "msg": hints.get(error["type"], "Check this value.")}
        for error in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": detail})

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

def check_existing_schema(connection):
    """Check compatibility without changing schema or records on an existing installation."""
    expected = Base.metadata.tables
    if connection.dialect.name == "postgresql":
        rows = connection.execute(text("""
            SELECT table_name, column_name, is_nullable, data_type
            FROM information_schema.columns
            WHERE table_schema = current_schema()
        """))
        columns = {(t, c): (nullable == "YES", kind) for t, c, nullable, kind in rows}
    else:
        inspector = inspect(connection)
        columns = {(t, c["name"]): (c["nullable"], str(c["type"]).lower())
                   for t in inspector.get_table_names() if t in expected
                   for c in inspector.get_columns(t)}
    existing = {t for t, _ in columns}
    if not existing.intersection(expected):
        return False
    issues = [f"missing {t}.{c.name}" for t, table in expected.items() for c in table.c
              if (t, c.name) not in columns]
    if not columns.get(("students", "roll_number"), (True, None))[0]:
        issues.append("students.roll_number must allow NULL")
    if columns.get(("sih_problem_statements", "description"), (None, "text"))[1] != "text":
        issues.append("sih_problem_statements.description must be TEXT")
    if issues:
        raise RuntimeError("Schema review required before startup. " + ", ".join(issues))
    return True


@app.on_event("startup")
def startup_db_init():
    """Only a blank database is initialized. Existing installations are read-only here."""
    from backend.database import SessionLocal
    with engine.begin() as conn:
        if conn.dialect.name == "postgresql":
            # Serialize concurrent first starts until both schema and seeds are committed.
            conn.execute(text("SELECT pg_advisory_xact_lock(425829111)"))
        if check_existing_schema(conn):
            return
        Base.metadata.create_all(bind=conn, checkfirst=False)
        with SessionLocal(bind=conn) as db:
            db.add_all(Problem(**row) for row in SEED_PROBLEMS)
            yukti_event = Event(
                name="YUKTI - DSA & Prompt Engineering Challenge",
                description="The ultimate battlefield to master Data Structures & Algorithms with generative AI prompting assistance.",
                status="active"
            )
            db.add(yukti_event)

            sih_event = Event(
                name="Smart India Hackathon 2026 Internal Hackathon",
                description="Chakravyuha Club's internal hackathon to select and nominate teams for SIH 2026.",
                status="active"
            )
            db.add(sih_event)

            orientation_event = Event(
                name="SIH 2026 Orientation for 1st Years",
                description="Exclusive orientation session for 1st year students — learn about Smart India Hackathon 2026, team building, problem statement selection, and Chakravyuha's mentorship programme. Only open to 1st year students.|year_restricted:1",
                status="upcoming"
            )
            db.add(orientation_event)

            from backend.seed_ps import seed
            seed(db)
            db.commit()


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "time": datetime.datetime.utcnow()}
