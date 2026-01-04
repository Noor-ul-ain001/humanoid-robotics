"""Add personalization cache table

Revision ID: 001_personalization
Revises:
Create Date: 2026-01-03

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_personalization'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create personalization_cache table."""
    op.create_table(
        'personalization_cache',
        sa.Column('id', sa.String(), nullable=False),
        sa.Column('content_hash', sa.String(length=64), nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('profile_hash', sa.String(length=64), nullable=False),
        sa.Column('personalized_content', sa.JSON(), nullable=False),
        sa.Column('personalization_api', sa.String(length=50), nullable=False),
        sa.Column('created_at', sa.DateTime(), nullable=True),
        sa.Column('accessed_at', sa.DateTime(), nullable=True),
        sa.Column('access_count', sa.Integer(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )

    # Create indexes for performance
    op.create_index(
        'ix_personalization_cache_content_hash',
        'personalization_cache',
        ['content_hash'],
        unique=False
    )
    op.create_index(
        'ix_personalization_cache_user_id',
        'personalization_cache',
        ['user_id'],
        unique=False
    )
    op.create_index(
        'ix_personalization_cache_profile_hash',
        'personalization_cache',
        ['profile_hash'],
        unique=False
    )
    op.create_index(
        'ix_personalization_cache_accessed_at',
        'personalization_cache',
        ['accessed_at'],
        unique=False
    )


def downgrade() -> None:
    """Drop personalization_cache table."""
    op.drop_index('ix_personalization_cache_accessed_at', table_name='personalization_cache')
    op.drop_index('ix_personalization_cache_profile_hash', table_name='personalization_cache')
    op.drop_index('ix_personalization_cache_user_id', table_name='personalization_cache')
    op.drop_index('ix_personalization_cache_content_hash', table_name='personalization_cache')
    op.drop_table('personalization_cache')
