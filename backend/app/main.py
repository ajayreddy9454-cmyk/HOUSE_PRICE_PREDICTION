"""FastAPI application entrypoint."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.salary import router as salary_router
from app.core.config import CORS_ORIGINS
from app.db.database import init_db
from app.ml.predictor import ModelNotReadyError, predictor


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    try:
        predictor.load_artifacts()
    except ModelNotReadyError:
        # Allow API to boot so /api/health reports model_loaded=False clearly
        pass
    yield


app = FastAPI(
    title="Employee Salary Prediction API",
    description="Full-stack AI/ML backend powered by FastAPI, Scikit-learn, and SQLite.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(salary_router)

