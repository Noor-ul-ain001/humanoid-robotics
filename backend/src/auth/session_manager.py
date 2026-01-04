"""
Session manager for UserSession database operations.
Handles refresh token storage, validation, and revocation.
"""
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, func

from src.models.user import User, UserSession
from src.config import settings
from src.auth.utils import hash_token


class SessionManager:
    """Manage user sessions (refresh tokens) in database."""

    @staticmethod
    async def create_session(
        db: AsyncSession,
        user: User,
        refresh_token: str,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> UserSession:
        """
        Create new user session with refresh token.

        Args:
            db: Database session
            user: User model instance
            refresh_token: Plain text refresh token (will be hashed)
            ip_address: Client IP address for audit trail
            user_agent: Client user agent for audit trail

        Returns:
            Created UserSession instance
        """
        # Enforce max sessions per user
        await SessionManager.cleanup_old_sessions(db, user.id)

        session = UserSession(
            user_id=user.id,
            session_token=hash_token(refresh_token),  # Store hashed for security
            expires_at=datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            ip_address=ip_address,
            user_agent=user_agent
        )

        db.add(session)
        await db.commit()
        await db.refresh(session)
        return session

    @staticmethod
    async def validate_session(
        db: AsyncSession,
        user_id: str,
        refresh_token: str
    ) -> Optional[UserSession]:
        """
        Validate refresh token and return session if valid.

        Args:
            db: Database session
            user_id: User ID to validate against
            refresh_token: Plain text refresh token

        Returns:
            UserSession if valid and not expired, None otherwise
        """
        hashed = hash_token(refresh_token)

        result = await db.execute(
            select(UserSession)
            .where(UserSession.user_id == user_id)
            .where(UserSession.session_token == hashed)
            .where(UserSession.expires_at > datetime.now(timezone.utc))
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def rotate_session(
        db: AsyncSession,
        old_session: UserSession,
        new_refresh_token: str
    ) -> UserSession:
        """
        Rotate refresh token (update existing session).

        Args:
            db: Database session
            old_session: Existing UserSession to update
            new_refresh_token: New plain text refresh token

        Returns:
            Updated UserSession instance
        """
        old_session.session_token = hash_token(new_refresh_token)
        old_session.expires_at = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)

        await db.commit()
        await db.refresh(old_session)
        return old_session

    @staticmethod
    async def revoke_session(db: AsyncSession, session_id: str) -> bool:
        """
        Revoke a specific session (logout).

        Args:
            db: Database session
            session_id: UserSession ID to revoke

        Returns:
            True if session was revoked, False if not found
        """
        result = await db.execute(
            delete(UserSession).where(UserSession.id == session_id)
        )
        await db.commit()
        return result.rowcount > 0

    @staticmethod
    async def revoke_all_sessions(db: AsyncSession, user_id: str) -> int:
        """
        Revoke all user sessions (logout all devices).

        Args:
            db: Database session
            user_id: User ID whose sessions to revoke

        Returns:
            Number of sessions revoked
        """
        result = await db.execute(
            delete(UserSession).where(UserSession.user_id == user_id)
        )
        await db.commit()
        return result.rowcount

    @staticmethod
    async def cleanup_old_sessions(db: AsyncSession, user_id: str):
        """
        Keep only the N most recent sessions per user.
        Deletes oldest sessions if MAX_SESSIONS_PER_USER exceeded.

        Args:
            db: Database session
            user_id: User ID to cleanup sessions for
        """
        # Get count of user sessions
        count_result = await db.execute(
            select(func.count(UserSession.id))
            .where(UserSession.user_id == user_id)
        )
        count = count_result.scalar()

        if count >= settings.MAX_SESSIONS_PER_USER:
            # Get sessions to delete (oldest ones)
            result = await db.execute(
                select(UserSession)
                .where(UserSession.user_id == user_id)
                .order_by(UserSession.created_at.desc())
                .offset(settings.MAX_SESSIONS_PER_USER - 1)
            )
            old_sessions = result.scalars().all()

            for session in old_sessions:
                await db.delete(session)

            await db.commit()
