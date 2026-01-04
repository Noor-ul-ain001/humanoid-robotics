# Database Migrations

This directory contains Alembic database migration scripts for the Physical AI Book backend.

## Overview

Alembic is a database migration tool for SQLAlchemy. It allows you to manage database schema changes in a version-controlled manner.

## Configuration

- **alembic.ini**: Configuration file (located in backend root)
- **env.py**: Environment configuration for migrations
- **versions/**: Directory containing migration scripts

## Environment Setup

Before running migrations, ensure you have set the `DATABASE_URL` environment variable:

```bash
# Example for Neon Postgres
export DATABASE_URL="postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb"
```

Or add it to your `.env` file in the backend directory.

## Common Commands

All commands should be run from the `backend/` directory.

### Check current migration status
```bash
alembic current
```

### View migration history
```bash
alembic history
```

### Create a new migration (auto-generate from models)
```bash
alembic revision --autogenerate -m "Add user table"
```

### Create a new empty migration
```bash
alembic revision -m "Custom migration"
```

### Apply all pending migrations
```bash
alembic upgrade head
```

### Rollback one migration
```bash
alembic downgrade -1
```

### Rollback to a specific revision
```bash
alembic downgrade <revision_id>
```

### Show SQL without executing (dry run)
```bash
alembic upgrade head --sql
```

## Migration Workflow

1. **Create/modify database models** in `src/db/models/`
2. **Import models in env.py** to enable autogenerate
3. **Generate migration**:
   ```bash
   alembic revision --autogenerate -m "Descriptive message"
   ```
4. **Review the generated migration** in `versions/` directory
5. **Apply the migration**:
   ```bash
   alembic upgrade head
   ```

## Important Notes

- **Always review auto-generated migrations** before applying them
- **Test migrations** on a development database first
- **Never modify applied migrations** - create a new migration instead
- **Use descriptive names** for migration messages
- The system uses **async SQLAlchemy** with the asyncpg driver for PostgreSQL

## Async Support

This setup uses async SQLAlchemy with asyncpg. The `env.py` file automatically:
- Loads `DATABASE_URL` from environment variables
- Converts sync connection strings to async format
- Runs migrations in async mode for compatibility with FastAPI

## Target Metadata

To enable auto-generation of migrations from your models, update `env.py`:

```python
# Import your models
from src.db.models import Base  # or specific model imports

# Set target metadata
target_metadata = Base.metadata
```

## Troubleshooting

### "Target database is not up to date"
Run `alembic upgrade head` to apply pending migrations.

### "Can't locate revision identified by 'xxxxx'"
The migration history is inconsistent. Check the `alembic_version` table in your database.

### Connection errors
Ensure `DATABASE_URL` is correctly set and the database is accessible.

### Import errors in migrations
Make sure the `prepend_sys_path` in `alembic.ini` is set correctly (should be `.`).

## Production Deployment

For production:
1. Always backup your database before running migrations
2. Test migrations in a staging environment first
3. Consider using offline migrations for large tables
4. Monitor migration execution time
5. Have a rollback plan ready

## Resources

- [Alembic Documentation](https://alembic.sqlalchemy.org/)
- [SQLAlchemy 2.0 Documentation](https://docs.sqlalchemy.org/en/20/)
- [FastAPI with Databases](https://fastapi.tiangolo.com/tutorial/sql-databases/)
