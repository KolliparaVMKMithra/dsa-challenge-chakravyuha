import os
import time
import logging
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

RUNNING_IN_DOCKER = os.path.exists('/.dockerenv')

DATABASE_URL_ENV = os.getenv("DATABASE_URL")
if DATABASE_URL_ENV and DATABASE_URL_ENV.strip():
    DATABASE_URL = DATABASE_URL_ENV
    IS_PRODUCTION = True
elif RUNNING_IN_DOCKER:
    raise RuntimeError("DATABASE_URL is required in Docker")
    IS_PRODUCTION = True
else:
    DATABASE_URL = "sqlite:///./dsa_challenge.db"
    IS_PRODUCTION = False

FALLBACK_DATABASE_URL = "sqlite:///./dsa_challenge.db"

engine = None
connected = False

if DATABASE_URL.startswith("postgresql"):
    # SQLAlchemy 2.1 changed the default driver. Use the project's installed driver.
    if DATABASE_URL.startswith("postgresql://"):
        DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
    max_retries = 10
    retry_interval = 2
    for attempt in range(1, max_retries + 1):
        try:
            logger.info(f"Connecting to primary PostgreSQL database (Attempt {attempt}/{max_retries})")
            engine = create_engine(DATABASE_URL, hide_parameters=True, pool_pre_ping=True,
                                   connect_args={"connect_timeout": 5})
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Successfully connected to primary PostgreSQL database.")
            connected = True
            break
        except Exception as e:
            logger.warning(f"Connection attempt {attempt} failed")
            if attempt < max_retries:
                time.sleep(retry_interval)
            else:
                last_exception = e
else:
    # SQLite logic
    try:
        engine = create_engine(DATABASE_URL, hide_parameters=True, connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {})
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        connected = True
        logger.info(f"Successfully connected to local SQLite database")
    except Exception as e:
        last_exception = e

if not connected:
    # In production, we do NOT fallback to SQLite to prevent silent data loss.
    if IS_PRODUCTION or DATABASE_URL.startswith("postgresql"):
        logger.critical(f"FATAL: Failed to connect to primary database. SQLite fallback is disabled for production PostgreSQL configurations to prevent data loss.")
        raise last_exception
    else:
        logger.error(f"Failed to connect to primary database: {last_exception}. Falling back to SQLite.")
        engine = create_engine(FALLBACK_DATABASE_URL, connect_args={"check_same_thread": False})

if engine.name == "sqlite":
    from sqlalchemy import event

    @event.listens_for(engine, "checkout")
    def enforce_constraints(connection, *_):
        connection.execute("PRAGMA foreign_keys=ON")


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
