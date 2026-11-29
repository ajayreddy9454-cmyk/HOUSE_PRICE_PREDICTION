"""Root entrypoint so `uvicorn main:app --reload` works directly from backend/."""

from app.main import app

__all__ = ["app"]

