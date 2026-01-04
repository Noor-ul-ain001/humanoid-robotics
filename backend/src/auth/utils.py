"""
Authentication utility functions for token generation, validation, and session management.
"""
import secrets
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt

from src.config import settings


def create_access_token(data: dict) -> str:
    """
    Create short-lived JWT access token.

    Args:
        data: Payload data (should include 'sub' for email and 'user_id')

    Returns:
        Encoded JWT token string
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.BETTER_AUTH_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt


def create_refresh_token() -> str:
    """
    Create cryptographically secure refresh token (random string).

    Returns:
        URL-safe random token with 256 bits of entropy
    """
    return secrets.token_urlsafe(32)  # 32 bytes = 256 bits


def hash_token(token: str) -> str:
    """
    Hash a token for secure storage (prevents rainbow table attacks).

    Args:
        token: Plain text token to hash

    Returns:
        SHA256 hexdigest of the token
    """
    return hashlib.sha256(token.encode()).hexdigest()


def create_csrf_token() -> str:
    """
    Create CSRF token for double-submit cookie pattern.

    Returns:
        Hex-encoded random token with 256 bits of entropy
    """
    return secrets.token_hex(32)  # 32 bytes = 256 bits as hex (64 characters)


def verify_csrf_token(cookie_token: str, header_token: str) -> bool:
    """
    Verify CSRF token using double-submit pattern.

    Args:
        cookie_token: CSRF token from cookie
        header_token: CSRF token from request header

    Returns:
        True if tokens match and are valid, False otherwise
    """
    return cookie_token == header_token and len(cookie_token) == 64


def decode_access_token(token: str) -> Optional[dict]:
    """
    Decode and validate access token.

    Args:
        token: JWT token string

    Returns:
        Decoded payload dict if valid, None if invalid or expired
    """
    try:
        payload = jwt.decode(
            token,
            settings.BETTER_AUTH_SECRET,
            algorithms=[settings.JWT_ALGORITHM]
        )

        # Verify token type
        if payload.get("type") != "access":
            return None

        return payload
    except jwt.PyJWTError:
        return None
