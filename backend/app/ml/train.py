"""
Phase 3: Scikit-learn Regression Training & Evaluation Script.
Can be run standalone anytime to retrain all models and update saved artifacts.
"""

from datetime import datetime, timezone
import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.ml.features import CATEGORICAL_FEATURES, NUMERIC_FEATURES, prepare_feature_dataframe
from app.ml.prepare_data import CLEANED_CSV, EDA_SUMMARY_JSON, run_data_pipeline

BASE_DIR = Path(__file__).resolve().parents[2]
MODELS_DIR = BASE_DIR / "models"
METADATA_PATH = MODELS_DIR / "model_metadata.json"

MODEL_FILENAMES = {
    "Linear Regression": "linear_regression.joblib",
    "Random Forest Regressor": "random_forest_regressor.joblib",
    "Gradient Boosting Regressor": "gradient_boosting_regressor.joblib",
}


def build_preprocessor() -> ColumnTransformer:
    numeric_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )


def train_and_evaluate() -> dict:
    if not CLEANED_CSV.exists() or not EDA_SUMMARY_JSON.exists():
        print("Cleaned dataset not found; running data preparation pipeline first...")
        run_data_pipeline()

    df = pd.read_csv(CLEANED_CSV)
    with open(EDA_SUMMARY_JSON, "r", encoding="utf-8") as f:
        dataset_info = json.load(f)

    X = prepare_feature_dataframe(df)
    y = df["salary"].astype(float)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    candidates = {
        "Linear Regression": LinearRegression(),
        "Random Forest Regressor": RandomForestRegressor(
            n_estimators=200, max_depth=16, random_state=42, n_jobs=-1
        ),
        "Gradient Boosting Regressor": GradientBoostingRegressor(
            n_estimators=200, learning_rate=0.08, max_depth=4, random_state=42
        ),
    }

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    metrics_summary = {}
    trained_pipelines = {}
    predictions_by_model = {}

    for name, estimator in candidates.items():
        pipeline = Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                ("regressor", estimator),
            ]
        )
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)

        mae = float(mean_absolute_error(y_test, y_pred))
        mse = float(mean_squared_error(y_test, y_pred))
        rmse = float(np.sqrt(mse))
        r2 = float(r2_score(y_test, y_pred))

        metrics_summary[name] = {
            "mae": round(mae, 2),
            "mse": round(mse, 2),
            "rmse": round(rmse, 2),
            "r2": round(r2, 4),
        }
        trained_pipelines[name] = pipeline
        predictions_by_model[name] = y_pred

        joblib.dump(pipeline, MODELS_DIR / MODEL_FILENAMES[name])
        print(f"[{name}] R2={r2:.4f} | MAE={mae:,.0f} | RMSE={rmse:,.0f}")

    # Select best model by highest validation R2
    best_name = max(metrics_summary, key=lambda k: metrics_summary[k]["r2"])
    joblib.dump(trained_pipelines[best_name], MODELS_DIR / "best_model.joblib")
    print(f"Selected best model: {best_name}")

    best_preds = predictions_by_model[best_name]
    actual_vs_predicted = [
        {"actual": round(float(a), 2), "predicted": round(float(p), 2)}
        for a, p in list(zip(y_test.values, best_preds))[:60]
    ]

    metadata = {
        "selected_model": best_name,
        "available_algorithms": list(candidates.keys()),
        "metrics": metrics_summary,
        "actual_vs_predicted": actual_vs_predicted,
        "dataset_info": dataset_info,
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }

    with open(METADATA_PATH, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    return metadata


if __name__ == "__main__":
    train_and_evaluate()

