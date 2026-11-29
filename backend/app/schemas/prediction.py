"""Pydantic request and response schemas with input validation."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator


class PredictionRequest(BaseModel):
    experience: float = Field(..., ge=0.0, le=45.0, description="Years of experience (0-45)")
    job_role: str = Field(..., min_length=2, max_length=100)
    education: str = Field(..., min_length=2, max_length=60)
    skills: list[str] = Field(..., min_length=1, description="List of technical skills")
    employment_type: str = Field(default="Full-time", min_length=2, max_length=60)
    previous_salary: Optional[float] = Field(default=None, ge=0.0, le=50000000.0)
    model_name: Optional[str] = Field(default=None)

    @field_validator("skills")
    @classmethod
    def validate_skills(cls, value: list[str]) -> list[str]:
        cleaned = [s.strip() for s in value if s and s.strip()]
        if not cleaned:
            raise ValueError("At least one valid technical skill must be provided.")
        return cleaned

    @field_validator("job_role", "education", "employment_type")
    @classmethod
    def strip_text(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Field cannot be empty.")
        return stripped


class PredictionResponse(BaseModel):
    id: int
    predicted_salary_inr: float
    predicted_salary_lpa: float
    model_name: str
    status: str
    created_at: datetime
    input_summary: dict


class HistoryItemResponse(BaseModel):
    id: int
    experience: float
    job_role: str
    education: str
    skills: list[str]
    employment_type: str
    previous_salary: Optional[float]
    predicted_salary: float
    model_name: str
    created_at: datetime


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    database: str

