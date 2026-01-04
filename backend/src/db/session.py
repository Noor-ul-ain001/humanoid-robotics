"""Database session management for SQLAlchemy.

This module provides async database session configuration and factory functions
for use with FastAPI dependency injection.
"""

import os
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import declarative_base

# Get database URL from environment variable or config
from src.config import settings

DATABASE_URL = settings.DATABASE_URL

# Convert sync psycopg2 URL to async asyncpg if needed (for Postgres)
if DATABASE_URL.startswith("postgresql+psycopg2://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql+psycopg2://", "postgresql+asyncpg://")
elif DATABASE_URL.startswith("postgresql://") and "asyncpg" not in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://")

# Create async engine
# echo=True will log all SQL statements (useful for development)
# pool_pre_ping=True ensures connections are alive before using them
# Note: SQLite doesn't support pool_size/max_overflow, only use these for Postgres
engine_kwargs = {
    "echo": False,  # Set to True for SQL query logging during development
}

if not DATABASE_URL.startswith("sqlite"):
    # Add connection pooling for Postgres (not supported by SQLite)
    engine_kwargs.update({
        "pool_pre_ping": True,
        "pool_size": 5,
        "max_overflow": 10,
    })

engine = create_async_engine(DATABASE_URL, **engine_kwargs)

# Create async session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# Base class for SQLAlchemy models
# All database models will inherit from this
Base = declarative_base()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency function for FastAPI to get database sessions.

    Usage in FastAPI endpoints:
        @app.get("/items/")
        async def read_items(db: AsyncSession = Depends(get_db)):
            # Use db session here
            pass

    Yields:
        AsyncSession: Database session that automatically closes after use
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """
    Initialize database tables.

    This function creates all tables defined in the Base metadata.
    Should be called on application startup.

    Note: In production, use Alembic migrations instead of this function.
    This is primarily useful for development and testing.
    """
    async with engine.begin() as conn:
        # Import all models here to ensure they are registered with Base
        # Example:
        # from src.db.models import User, Chapter, Progress

        # Create all tables
        await conn.run_sync(Base.metadata.create_all)


async def close_db() -> None:
    """
    Close all database connections.

    Should be called on application shutdown to ensure
    all connections are properly closed.
    """
    await engine.dispose()
