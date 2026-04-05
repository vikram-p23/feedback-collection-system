import sqlalchemy
from databases import Database

# Define the database URL for SQLite.
# This will create a file named 'feedback.db' in the same directory.
DATABASE_URL = "sqlite:///./feedback.db"

# Create a Database instance for async connections
database = Database(DATABASE_URL)

# SQLAlchemy metadata
metadata = sqlalchemy.MetaData()

# Define the 'feedback' table
feedback = sqlalchemy.Table(
    "feedback",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("student_name", sqlalchemy.String),
    sqlalchemy.Column("course_name", sqlalchemy.String),
    sqlalchemy.Column("feedback_text", sqlalchemy.String),
    sqlalchemy.Column("rating", sqlalchemy.Integer),
    sqlalchemy.Column("created_at", sqlalchemy.String),
    sqlalchemy.Column("updated_at", sqlalchemy.String),
)

# Create an engine to create the table
engine = sqlalchemy.create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)

# Create the table in the database if it doesn't exist
metadata.create_all(engine)