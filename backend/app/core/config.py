import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


def _normalize_database_url(url: str | None) -> str | None:
    if not url:
        return None
    # Render often provides postgres://; SQLAlchemy needs an explicit driver.
    # Use psycopg v3 (works on Render's newer Python).
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    if url.startswith("postgresql+psycopg2://"):
        url = "postgresql+psycopg://" + url[len("postgresql+psycopg2://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://") :]
    return url


class conf:
    db_host = os.getenv("DB_HOST", "localhost")
    db_name = os.getenv("DB_NAME", "coffee_app")
    db_port = int(os.getenv("DB_PORT", "3306"))
    db_user = os.getenv("DB_USER", "root")
    db_password = os.getenv("DB_PASSWORD", "")
    # Overrides the MySQL settings above (Render Postgres, sqlite tests, etc.).
    database_url = _normalize_database_url(os.getenv("DATABASE_URL"))

    secret_key = os.getenv("SECRET_KEY", "")
    access_token_expire_minutes = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))

    google_places_api_key = os.getenv("GOOGLE_PLACES_API_KEY", "")

    app_host = os.getenv("APP_HOST", "0.0.0.0")
    app_port = int(os.getenv("APP_PORT", "8000"))
