"""
Phase 2: Dataset Generation (Clearly Labelled Synthetic Development Data),
Data Cleaning, Preprocessing, and Exploratory Data Analysis (EDA).
"""

import json
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
EDA_DIR = DATA_DIR / "eda"
RAW_CSV = DATA_DIR / "raw_employee_salaries.csv"
CLEANED_CSV = DATA_DIR / "cleaned_employee_salaries.csv"
EDA_SUMMARY_JSON = DATA_DIR / "eda_summary.json"

JOB_ROLES = [
    "Software Engineer",
    "Data Scientist",
    "Machine Learning Engineer",
    "Frontend Developer",
    "Backend Developer",
    "DevOps Engineer",
    "Product Manager",
    "Data Analyst",
    "Cloud Architect",
    "QA Engineer",
]

ROLE_BASE_INR = {
    "Software Engineer": 650000,
    "Data Scientist": 800000,
    "Machine Learning Engineer": 880000,
    "Frontend Developer": 580000,
    "Backend Developer": 660000,
    "DevOps Engineer": 740000,
    "Product Manager": 920000,
    "Data Analyst": 520000,
    "Cloud Architect": 1050000,
    "QA Engineer": 480000,
}

EDUCATION_LEVELS = ["High School", "Bachelor's", "Master's", "PhD"]
EDUCATION_MULT = {
    "High School": 0.82,
    "Bachelor's": 1.00,
    "Master's": 1.18,
    "PhD": 1.32,
}

EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Remote"]
EMPLOYMENT_MULT = {
    "Full-time": 1.00,
    "Part-time": 0.58,
    "Contract": 1.08,
    "Remote": 1.04,
}

SKILL_POOL = [
    "Python",
    "SQL",
    "Machine Learning",
    "React",
    "AWS",
    "Docker",
    "Java",
    "Data Analysis",
    "TensorFlow",
    "Kubernetes",
    "FastAPI",
    "TypeScript",
]

HIGH_VALUE_SKILLS = {"Machine Learning", "AWS", "Kubernetes", "TensorFlow", "Cloud Architect"}


def generate_synthetic_raw_dataset(n_rows: int = 1200, seed: int = 42) -> pd.DataFrame:
    """Generate a clearly labelled synthetic employee salary dataset with realistic noise."""
    rng = np.random.default_rng(seed)

    experiences = np.round(rng.uniform(0.0, 22.0, size=n_rows), 1)
    roles = rng.choice(JOB_ROLES, size=n_rows)
    educations = rng.choice(EDUCATION_LEVELS, size=n_rows, p=[0.08, 0.52, 0.32, 0.08])
    emp_types = rng.choice(EMPLOYMENT_TYPES, size=n_rows, p=[0.65, 0.08, 0.12, 0.15])

    skills_list = []
    skill_counts = []
    high_skill_bonus = []
    for _ in range(n_rows):
        k = int(rng.integers(2, 6))
        chosen = rng.choice(SKILL_POOL, size=k, replace=False).tolist()
        skills_list.append(", ".join(sorted(chosen)))
        skill_counts.append(k)
        hv = sum(1 for s in chosen if s in HIGH_VALUE_SKILLS)
        high_skill_bonus.append(hv * 65000)

    salaries = []
    previous_salaries = []
    for i in range(n_rows):
        base = ROLE_BASE_INR[roles[i]]
        exp_growth = experiences[i] * 145000 + (experiences[i] ** 1.35) * 18000
        edu_m = EDUCATION_MULT[educations[i]]
        emp_m = EMPLOYMENT_MULT[emp_types[i]]
        skill_b = skill_counts[i] * 32000 + high_skill_bonus[i]

        noise = rng.normal(0, 85000)
        sal = max(240000, (base + exp_growth + skill_b) * edu_m * emp_m + noise)
        sal = round(float(sal), -3)
        salaries.append(sal)

        if experiences[i] < 0.8:
            prev_sal = np.nan
        else:
            prev_sal = round(float(sal * rng.uniform(0.74, 0.92)), -3)
        previous_salaries.append(prev_sal)

    df = pd.DataFrame(
        {
            "experience": experiences,
            "job_role": roles,
            "education": educations,
            "skills": skills_list,
            "skill_count": skill_counts,
            "employment_type": emp_types,
            "previous_salary": previous_salaries,
            "salary": salaries,
        }
    )

    # Inject realistic data quality issues to test cleaning pipeline
    # 1. Missing values
    miss_idx_exp = rng.choice(n_rows, size=18, replace=False)
    df.loc[miss_idx_exp, "experience"] = np.nan

    miss_idx_edu = rng.choice(n_rows, size=15, replace=False)
    df.loc[miss_idx_edu, "education"] = np.nan

    miss_idx_emp = rng.choice(n_rows, size=12, replace=False)
    df.loc[miss_idx_emp, "employment_type"] = np.nan

    # 2. Invalid salaries (negative, zero, extreme outlier)
    df.loc[rng.choice(n_rows, size=8, replace=False), "salary"] = -50000
    df.loc[rng.choice(n_rows, size=6, replace=False), "salary"] = 0
    df.loc[rng.choice(n_rows, size=4, replace=False), "salary"] = 95000000

    # 3. Duplicate rows
    duplicates = df.sample(n=25, random_state=seed)
    df = pd.concat([df, duplicates], ignore_index=True)

    return df


def clean_dataset(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Clean raw dataset: deduplicate, remove invalid salaries, handle missing values."""
    raw_count = len(df)
    missing_before = df.isnull().sum().to_dict()

    # Remove exact duplicates
    df_clean = df.drop_duplicates().copy()
    duplicates_removed = raw_count - len(df_clean)

    # Filter invalid salary values (must be between 150,000 INR and 15,000,000 INR)
    valid_salary_mask = df_clean["salary"].notna() & (df_clean["salary"] >= 150000) & (
        df_clean["salary"] <= 15000000
    )
    invalid_salaries_removed = int((~valid_salary_mask).sum())
    df_clean = df_clean[valid_salary_mask].copy()

    # Ensure skill_count is consistent with skills string
    df_clean["skills"] = df_clean["skills"].fillna("Python")
    df_clean["skill_count"] = df_clean["skills"].apply(
        lambda s: len([x.strip() for x in str(s).split(",") if x.strip()])
    )

    # Impute missing experience with median, categoricals with mode, previous_salary with 0/median indicator
    df_clean["experience"] = df_clean["experience"].fillna(df_clean["experience"].median())
    df_clean["education"] = df_clean["education"].fillna(df_clean["education"].mode()[0])
    df_clean["employment_type"] = df_clean["employment_type"].fillna(
        df_clean["employment_type"].mode()[0]
    )
    df_clean["previous_salary"] = df_clean["previous_salary"].fillna(
        df_clean["previous_salary"].median()
    )

    df_clean = df_clean.reset_index(drop=True)

    stats = {
        "source": "Synthetic Employee Salary Dataset (Development Sample)",
        "is_synthetic": True,
        "license": "MIT / Project Development Sample",
        "total_records": int(raw_count),
        "cleaned_records": int(len(df_clean)),
        "duplicates_removed": int(duplicates_removed),
        "invalid_salaries_removed": int(invalid_salaries_removed),
        "missing_values_before": {k: int(v) for k, v in missing_before.items()},
        "columns": list(df_clean.columns),
        "salary_min_inr": float(df_clean["salary"].min()),
        "salary_max_inr": float(df_clean["salary"].max()),
        "salary_mean_inr": float(round(df_clean["salary"].mean(), 2)),
        "salary_median_inr": float(round(df_clean["salary"].median(), 2)),
    }
    return df_clean, stats


def create_eda_visualizations(df: pd.DataFrame) -> None:
    """Generate and save EDA plots for salary distribution and feature relationships."""
    EDA_DIR.mkdir(parents=True, exist_ok=True)
    plt.style.use("dark_background")

    # 1. Salary Distribution
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.hist(df["salary"] / 100000, bins=30, color="#22d3ee", edgecolor="#0f172a", alpha=0.85)
    ax.set_title("Salary Distribution (LPA)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Annual Salary (LPA)")
    ax.set_ylabel("Employee Count")
    fig.tight_layout()
    fig.savefig(EDA_DIR / "salary_distribution.png", dpi=150)
    plt.close(fig)

    # 2. Experience vs Salary
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.scatter(df["experience"], df["salary"] / 100000, alpha=0.5, color="#a855f7", s=22)
    ax.set_title("Years of Experience vs Salary", fontsize=13, fontweight="bold")
    ax.set_xlabel("Years of Experience")
    ax.set_ylabel("Annual Salary (LPA)")
    fig.tight_layout()
    fig.savefig(EDA_DIR / "experience_vs_salary.png", dpi=150)
    plt.close(fig)

    # 3. Job Role vs Average Salary
    role_means = (df.groupby("job_role")["salary"].mean() / 100000).sort_values()
    fig, ax = plt.subplots(figsize=(9, 5))
    role_means.plot(kind="barh", ax=ax, color="#2dd4bf")
    ax.set_title("Average Salary by Job Role (LPA)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Average Annual Salary (LPA)")
    fig.tight_layout()
    fig.savefig(EDA_DIR / "job_role_vs_salary.png", dpi=150)
    plt.close(fig)

    # 4. Education vs Average Salary
    edu_order = ["High School", "Bachelor's", "Master's", "PhD"]
    edu_means = (df.groupby("education")["salary"].mean() / 100000).reindex(edu_order)
    fig, ax = plt.subplots(figsize=(7, 5))
    edu_means.plot(kind="bar", ax=ax, color="#fb923c")
    ax.set_title("Average Salary by Education Qualification (LPA)", fontsize=13, fontweight="bold")
    ax.set_ylabel("Average Annual Salary (LPA)")
    ax.tick_params(axis="x", rotation=0)
    fig.tight_layout()
    fig.savefig(EDA_DIR / "education_vs_salary.png", dpi=150)
    plt.close(fig)

    # 5. Salary Trends Across Experience Groups
    bins = [0, 2, 5, 10, 15, 25]
    labels = ["0-2 yrs", "2-5 yrs", "5-10 yrs", "10-15 yrs", "15+ yrs"]
    df_tmp = df.copy()
    df_tmp["exp_group"] = pd.cut(df_tmp["experience"], bins=bins, labels=labels, include_lowest=True)
    group_means = df_tmp.groupby("exp_group", observed=False)["salary"].mean() / 100000
    fig, ax = plt.subplots(figsize=(8, 5))
    group_means.plot(kind="line", marker="o", linewidth=2.5, color="#38bdf8", ax=ax)
    ax.set_title("Salary Trends Across Experience Groups", fontsize=13, fontweight="bold")
    ax.set_xlabel("Experience Group")
    ax.set_ylabel("Average Annual Salary (LPA)")
    ax.grid(alpha=0.2)
    fig.tight_layout()
    fig.savefig(EDA_DIR / "salary_trends_experience_groups.png", dpi=150)
    plt.close(fig)


def run_data_pipeline() -> dict:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    raw_df = generate_synthetic_raw_dataset()
    raw_df.to_csv(RAW_CSV, index=False)

    cleaned_df, stats = clean_dataset(raw_df)
    cleaned_df.to_csv(CLEANED_CSV, index=False)

    create_eda_visualizations(cleaned_df)

    with open(EDA_SUMMARY_JSON, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)

    print(f"Raw dataset saved: {RAW_CSV} ({len(raw_df)} rows)")
    print(f"Cleaned dataset saved: {CLEANED_CSV} ({len(cleaned_df)} rows)")
    print(f"EDA plots saved to: {EDA_DIR}")
    return stats


if __name__ == "__main__":
    run_data_pipeline()

