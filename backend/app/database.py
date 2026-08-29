from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# 1. Define the SQLite database file location
SQLALCHEMY_DATABASE_URL = "sqlite:///./assetpulse.db"

# 2. Create the engine. "check_same_thread": False is required specifically for SQLite with FastAPI
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 3. Create a session maker to handle database transactions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Base class for all ORM models to inherit from
Base = declarative_base()

# 5. Dependency generator function to open and safely close a database session per request
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()