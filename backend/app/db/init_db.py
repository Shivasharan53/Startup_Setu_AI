from app.db.session import Base, engine
from app.models import User, IncubatorProfile, Cohort

def create_tables():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    create_tables()