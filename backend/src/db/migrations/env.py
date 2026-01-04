"""Alembic environment configuration for database migrations.

This module configures Alembic to work with async SQLAlchemy and
loads database connection settings from environment variables.
"""

import asyncio
import os
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from alembic import context

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Load DATABASE_URL from environment variable
# This allows us to use different databases for dev/staging/production
database_url = os.getenv("DATABASE_URL")
if database_url:
    # Set the sqlalchemy.url in the config
    config.set_main_option("sqlalchemy.url", database_url)
else:
    # Fallback to a placeholder if DATABASE_URL is not set
    # This allows alembic commands to run without error, but will fail on actual migration
    config.set_main_option(
        "sqlalchemy.url",
        "postgresql+psycopg2://user:pass@localhost/dbname"
    )

# Add your model's MetaData object here for 'autogenerate' support
# Import all models to ensure they're registered with Base.metadata
from src.db.session import Base
from src.models import user, conversation, content  # Import all model modules

target_metadata = Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    """Execute the actual migrations with the provided connection."""
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Run migrations in 'online' mode with async support.

    In this scenario we need to create an Engine
    and associate a connection with the context.
    This function uses async SQLAlchemy for compatibility
    with FastAPI and modern async Python patterns.
    """
    # Get the database URL from config
    url = config.get_main_option("sqlalchemy.url")

    # For async support, we need to use the async driver
    # Convert postgresql+psycopg2:// to postgresql+asyncpg://
    # For SQLite, keep sqlite+aiosqlite:// as is
    if url and url.startswith("sqlite"):
        # SQLite: keep as is (already has aiosqlite)
        pass
    elif url and url.startswith("postgresql+psycopg2://"):
        url = url.replace("postgresql+psycopg2://", "postgresql+asyncpg://")
    elif url and url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+asyncpg://")

    # Create async engine configuration
    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = url

    connectable = async_engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    This is the entry point that Alembic calls.
    It delegates to the async function.
    """
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
