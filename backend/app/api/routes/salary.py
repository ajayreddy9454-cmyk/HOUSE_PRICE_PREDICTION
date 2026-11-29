"""FastAPI route handlers for health, model info, prediction, and history."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import PredictionRecord
from app.ml.predictor import ModelNotReadyError, predictor
from app.schemas.prediction import (
    HealthResponse,
    HistoryItemResponse,
    PredictionRequest,
    PredictionResponse,
)

router = APIRouter(prefix="/api", tags=["Salary Prediction"])


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """Verify backend, SQLite database, and ML model availability."""
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    model_loaded = True
    try:
        predictor.get_metadata()
    except ModelNotReadyError:
        model_loaded = False

    return HealthResponse(
        status="ok",
        model_loaded=model_loaded,
        database=db_status,
    )


@router.get("/model-info")
def get_model_info():
    """Return selected model, available algorithms, evaluation metrics, and dataset metadata."""
    try:
        return predictor.get_metadata()
    except ModelNotReadyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.post("/predict", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
def predict_salary(payload: PredictionRequest, db: Session = Depends(get_db)):
    """Run employee profile through the trained ML pipeline and store prediction in SQLite."""
    skills_str = ", ".join(payload.skills)
    employee_features = {
        "experience": payload.experience,
        "job_role": payload.job_role,
        "education": payload.education,
        "skills": skills_str,
        "employment_type": payload.employment_type,
        "previous_salary": payload.previous_salary,
    }

    try:
        predicted_inr, used_model = predictor.predict(
            employee_features, requested_model=payload.model_name
        )
    except ModelNotReadyError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    record = PredictionRecord(
        experience=payload.experience,
        job_role=payload.job_role,
        education=payload.education,
        skills=skills_str,
        employment_type=payload.employment_type,
        previous_salary=payload.previous_salary,
        predicted_salary=predicted_inr,
        model_name=used_model,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return PredictionResponse(
        id=record.id,
        predicted_salary_inr=predicted_inr,
        predicted_salary_lpa=round(predicted_inr / 100000.0, 2),
        model_name=used_model,
        status="Completed & Saved to SQLite",
        created_at=record.created_at,
        input_summary={
            "experience": payload.experience,
            "job_role": payload.job_role,
            "education": payload.education,
            "skills": payload.skills,
            "employment_type": payload.employment_type,
            "previous_salary": payload.previous_salary,
        },
    )


@router.get("/history", response_model=list[HistoryItemResponse])
def get_prediction_history(db: Session = Depends(get_db)):
    """Return all saved predictions ordered newest first."""
    records = (
        db.query(PredictionRecord)
        .order_by(PredictionRecord.created_at.desc(), PredictionRecord.id.desc())
        .all()
    )
    return [
        HistoryItemResponse(
            id=r.id,
            experience=r.experience,
            job_role=r.job_role,
            education=r.education,
            skills=[s.strip() for s in r.skills.split(",") if s.strip()],
            employment_type=r.employment_type,
            previous_salary=r.previous_salary,
            predicted_salary=r.predicted_salary,
            model_name=r.model_name,
            created_at=r.created_at,
        )
        for r in records
    ]


@router.delete("/history/{prediction_id}")
def delete_prediction(prediction_id: int, db: Session = Depends(get_db)):
    """Delete a prediction record by ID from SQLite."""
    record = db.query(PredictionRecord).filter(PredictionRecord.id == prediction_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prediction record #{prediction_id} not found.",
        )
    db.delete(record)
    db.commit()
    return {"deleted": True, "id": prediction_id}

