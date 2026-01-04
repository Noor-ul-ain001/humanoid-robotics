"""
Application configuration using Pydantic Settings.
Loads environment variables from .env file.
"""
from pydantic_settings import BaseSettings
from typing import List
import json


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./app.db"

    # Qdrant Vector Database
    QDRANT_URL: str
    QDRANT_API_KEY: str
    QDRANT_COLLECTION: str = "physical_ai_book"

    # AI APIs
    GROQ_API_KEY: str
    GEMINI_API_KEY: str = ""
    GOOGLE_TRANSLATE_API_KEY: str = ""

    # Authentication
    BETTER_AUTH_SECRET: str
    BETTER_AUTH_URL: str = "http://localhost:8000"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15  # 15 minutes (was 7 days)
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7  # 7 days

    # Cookie Security
    COOKIE_DOMAIN: str = ""  # Empty string = same-origin only
    COOKIE_SECURE: bool = False  # Set to True in production (requires HTTPS)
    COOKIE_SAMESITE: str = "lax"  # Options: strict, lax, none
    COOKIE_HTTPONLY: bool = True  # Access token should be httpOnly

    # Security & CSRF Protection
    CSRF_SECRET_KEY: str = "generate-a-random-secret-key-here"
    CSRF_TOKEN_EXPIRE_MINUTES: int = 60
    CSRF_HEADER_NAME: str = "X-CSRF-Token"
    CSRF_COOKIE_NAME: str = "csrf_token"
    ENABLE_RATE_LIMITING: bool = True
    RATE_LIMIT_STORAGE: str = "memory"
    ENABLE_SECURITY_HEADERS: bool = True

    # Session Management
    ENABLE_SESSION_ROTATION: bool = True  # Rotate refresh tokens on use
    MAX_SESSIONS_PER_USER: int = 5  # Limit concurrent sessions per user

    # CORS
    ALLOWED_ORIGINS: str = '["http://localhost:3000","http://127.0.0.1:3000"]'

    # API Configuration
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "Physical AI Book API"
    ENVIRONMENT: str = "development"

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    # Redis (optional)
    REDIS_URL: str = "memory://"

    @property
    def allowed_origins_list(self) -> List[str]:
        """Parse ALLOWED_ORIGINS JSON string to list."""
        try:
            return json.loads(self.ALLOWED_ORIGINS)
        except json.JSONDecodeError:
            return ["http://localhost:3000"]

    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields from .env


# Global settings instance
settings = Settings()
