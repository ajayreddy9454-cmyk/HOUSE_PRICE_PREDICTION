"""Shared feature engineering helpers used identically in training and inference."""

import pandas as pd

HIGH_VALUE_SKILLS = {"machine learning", "aws", "kubernetes", "tensorflow", "cloud architect"}

NUMERIC_FEATURES = ["experience", "skill_count", "high_value_skill_count", "previous_salary"]
CATEGORICAL_FEATURES = ["job_role", "education", "employment_type"]
FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def prepare_feature_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Derive consistent model input features from raw employee records."""
    out = df.copy()

    def _parse_skills(val) -> list[str]:
        if isinstance(val, list):
            return [str(s).strip() for s in val if str(s).strip()]
        if pd.isna(val):
            return []
        return [s.strip() for s in str(val).split(",") if s.strip()]

    parsed = out["skills"].apply(_parse_skills) if "skills" in out.columns else pd.Series([[]] * len(out))
    out["skill_count"] = parsed.apply(len)
    out["high_value_skill_count"] = parsed.apply(
        lambda items: sum(1 for s in items if s.lower() in HIGH_VALUE_SKILLS)
    )

    for col in NUMERIC_FEATURES:
        if col not in out.columns:
            out[col] = None
        out[col] = pd.to_numeric(out[col], errors="coerce")

    for col in CATEGORICAL_FEATURES:
        if col not in out.columns:
            out[col] = None

    return out[FEATURE_COLUMNS]

