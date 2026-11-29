"""ML inference loader and predictor service."""

import json
from pathlib import Path
import joblib
import pandas as pd

from app.ml.features import prepare_feature_dataframe
from app.ml.train import METADATA_PATH, MODEL_FILENAMES, MODELS_DIR


class ModelNotReadyError(RuntimeError):
    """Raised when trained model artifacts or metadata are missing."""


class SalaryPredictor:
    """Loads serialized Scikit-learn pipelines and performs salary inference."""

    def __init__(self) -> None:
        self._models: dict[str, object] = {}
        self._metadata: dict | None = None

    def load_artifacts(self) -> None:
        if not METADATA_PATH.exists():
            raise ModelNotReadyError(
                "Model metadata not found. Run `python -m app.ml.train` to train models."
            )

        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            self._metadata = json.load(f)

        self._models = {}
        for alg_name, filename in MODEL_FILENAMES.items():
            path = MODELS_DIR / filename
            if path.exists():
                self._models[alg_name] = joblib.load(path)

        best_path = MODELS_DIR / "best_model.joblib"
        if not self._models and best_path.exists():
            selected = self._metadata.get("selected_model", "Best Model")
            self._models[selected] = joblib.load(best_path)

        if not self._models:
            raise ModelNotReadyError(
                "No trained model files found in backend/models/. Run training first."
            )

    def get_metadata(self) -> dict:
        if self._metadata is None:
            self.load_artifacts()
        return self._metadata  # type: ignore[return-value]

    def predict(self, employee_data: dict, requested_model: str | None = None) -> tuple[float, str]:
        if self._metadata is None or not self._models:
            self.load_artifacts()

        assert self._metadata is not None
        model_name = requested_model or self._metadata["selected_model"]

        if model_name not in self._models:
            available = ", ".join(self._models.keys())
            raise ValueError(f"Unsupported model '{model_name}'. Available: {available}")

        df_raw = pd.DataFrame([employee_data])
        X = prepare_feature_dataframe(df_raw)
        prediction = float(self._models[model_name].predict(X)[0])  # type: ignore[attr-defined]
        # Guard against negative linear extrapolation on extreme edge inputs
        prediction = max(150000.0, round(prediction, 2))
        return prediction, model_name


predictor = SalaryPredictor()

