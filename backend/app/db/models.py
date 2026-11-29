"""SQLAlchemy ORM models for prediction history."""

from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, Integer, String

from app.db.database import Base


class PredictionRecord(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    experience = Column(Float, nullable=False)
    job_role = Column(String(120), nullable=False)
    education = Column(String(80), nullable=False)
    skills = Column(String(500), nullable=False)
    employment_type = Column(String(60), nullable=False, default="Full-time")
    previous_salary = Column(Float, nullable=True)
    predicted_salary = Column(Float, nullable=False)
    model_name = Column(String(120), nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

