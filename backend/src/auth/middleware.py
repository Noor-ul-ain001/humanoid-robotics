"""
Authentication middleware for protecting API endpoints.
Supports both Bearer tokens (legacy) and httpOnly cookies (new).
"""
from datetime import datetime, timedelta
from typing import Optional
from fastapi import HTTPException, status, Depends, Request, Cookie
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import jwt

from src.db.session import get_db
from src.models.user import User
from src.config import settings
from src.auth.utils import decode_access_token


# auto_error=False allows us to handle missing tokens manually
security = HTTPBearer(auto_error=False)


class AuthManager:
    """Authentication manager for handling JWT tokens and user validation."""

    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[int] = None) -> str:
        """
        Create JWT access token (deprecated - use auth.utils.create_access_token).

        This method is kept for backwards compatibility.
        """
        # Delegate to new function
        from src.auth.utils import create_access_token as new_create_access_token
        return new_create_access_token(data)

    @staticmethod
    async def get_current_user(
        request: Request,
        credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
        access_token: Optional[str] = Cookie(None),
        db: AsyncSession = Depends(get_db)
    ) -> User:
        """
        Get current user from JWT token.

        Supports BOTH authentication methods for gradual migration:
        1. httpOnly cookie (new, preferred method)
        2. Bearer token in Authorization header (legacy support)

        Args:
            request: FastAPI request object
            credentials: Optional Bearer token from Authorization header
            access_token: Optional JWT from httpOnly cookie
            db: Database session

        Returns:
            Authenticated User instance

        Raises:
            HTTPException: If authentication fails or user is inactive
        """
        credentials_exception = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

        token = None

        # Try cookie first (preferred method)
        if access_token:
            token = access_token
        # Fallback to Bearer token (legacy support)
        elif credentials:
            token = credentials.credentials
        else:
            raise credentials_exception

        # Decode and validate token
        payload = decode_access_token(token)
        if not payload:
            raise credentials_exception

        email: str = payload.get("sub")
        user_id: str = payload.get("user_id")

        if email is None or user_id is None:
            raise credentials_exception

        # Get user from database
        result = await db.execute(select(User).filter(User.id == user_id))
        user = result.scalar_one_or_none()

        if user is None:
            raise credentials_exception

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Inactive user account",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return user