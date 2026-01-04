"""
Authentication API endpoints for user signup, login, and profile management.
Uses httpOnly cookies with CSRF protection for session management.
"""
from datetime import datetime, timedelta
from typing import Optional

import bcrypt
from fastapi import APIRouter, Depends, HTTPException, status, Response, Request, Cookie
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from src.db.session import get_db
from src.models.user import User, UserProfile, UserSession
from src.config import settings
from src.schemas.user import UserResponse, UserProfileCreate, UserProfileResponse
from src.auth.middleware import AuthManager
from src.auth.utils import (
    create_access_token,
    create_refresh_token,
    create_csrf_token,
    hash_token,
)
from src.auth.session_manager import SessionManager


router = APIRouter()


# ============= Request/Response Models =============

class UserCreateRequest(BaseModel):
    """Request model for user registration."""
    email: str = Field(..., description="User's email address")
    password: str = Field(..., min_length=8, description="User password (min 8 characters)")
    software_background: list[str] = Field(default_factory=list, description="User's software background")
    hardware_background: list[str] = Field(default_factory=list, description="User's hardware background")


class UserLoginRequest(BaseModel):
    """Request model for user login."""
    email: str = Field(..., description="User's email address")
    password: str = Field(..., description="User password")


class UserLoginResponse(BaseModel):
    """Response model for user login (for legacy clients only)."""
    access_token: str  # Still return for backwards compatibility
    token_type: str = "bearer"
    user: UserResponse
    message: str = "Login successful. Cookies set for secure authentication."


# ============= Helper Functions =============

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash."""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def get_password_hash(password: str) -> str:
    """Hash password using bcrypt."""
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pwd_bytes, salt)
    return hashed.decode('utf-8')


async def authenticate_user(db: AsyncSession, email: str, password: str) -> Optional[User]:
    """Authenticate user by email and password."""
    result = await db.execute(select(User).filter(User.email == email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(password, user.password_hash):
        return None

    return user


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str,
    csrf_token: str
):
    """Set authentication cookies on response."""
    # Access token (httpOnly, short-lived)
    response.set_cookie(
        key="access_token",
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=True,  # JavaScript can't access (XSS protection)
        secure=settings.COOKIE_SECURE,  # HTTPS only in production
        samesite=settings.COOKIE_SAMESITE,
        domain=settings.COOKIE_DOMAIN if settings.COOKIE_DOMAIN else None,
    )

    # Refresh token (httpOnly, long-lived)
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        domain=settings.COOKIE_DOMAIN if settings.COOKIE_DOMAIN else None,
    )

    # CSRF token (readable by JavaScript, same expiry as access token)
    response.set_cookie(
        key=settings.CSRF_COOKIE_NAME,
        value=csrf_token,
        max_age=settings.CSRF_TOKEN_EXPIRE_MINUTES * 60,
        httponly=False,  # JavaScript needs to read this
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        domain=settings.COOKIE_DOMAIN if settings.COOKIE_DOMAIN else None,
    )


def clear_auth_cookies(response: Response):
    """Clear authentication cookies."""
    for cookie_name in ["access_token", "refresh_token", settings.CSRF_COOKIE_NAME]:
        response.delete_cookie(
            key=cookie_name,
            domain=settings.COOKIE_DOMAIN if settings.COOKIE_DOMAIN else None,
            secure=settings.COOKIE_SECURE,
            samesite=settings.COOKIE_SAMESITE,
        )


# ============= API Endpoints =============

@router.post("/register")
async def register_user(
    user_request: UserCreateRequest,
    http_request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user with email and password.
    Automatically logs user in and sets authentication cookies.
    """
    # Check if user already exists
    result = await db.execute(select(User).filter(User.email == user_request.email))
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Hash password
    hashed_password = get_password_hash(user_request.password)

    # Create user
    user = User(
        email=user_request.email,
        password_hash=hashed_password
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    # Create user profile with background information
    profile = UserProfile(
        user_id=user.id,
        software_background=user_request.software_background,
        hardware_background=user_request.hardware_background
    )

    db.add(profile)
    await db.commit()

    # Auto-login: Create tokens and session
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id}
    )
    refresh_token = create_refresh_token()
    csrf_token = create_csrf_token()

    # Create session in database
    await SessionManager.create_session(
        db=db,
        user=user,
        refresh_token=refresh_token,
        ip_address=http_request.client.host if http_request.client else None,
        user_agent=http_request.headers.get("user-agent")
    )

    # Set authentication cookies
    set_auth_cookies(response, access_token, refresh_token, csrf_token)

    # Return user data with success message
    user_response = UserResponse(
        id=user.id,
        email=user.email,
        created_at=user.created_at
    )

    return {
        "user": user_response.model_dump(),
        "message": "Registration successful. You are now logged in.",
        "access_token": access_token,  # For backwards compatibility
        "token_type": "bearer"
    }


@router.post("/login")
async def login_user(
    login_request: UserLoginRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db)
):
    """
    Authenticate user and set httpOnly cookies with access/refresh tokens.

    Also returns JSON for backwards compatibility with old clients.
    """
    user = await authenticate_user(db, login_request.email, login_request.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Inactive user account",
        )

    # Create tokens
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id}
    )
    refresh_token = create_refresh_token()
    csrf_token = create_csrf_token()

    # Create session in database
    await SessionManager.create_session(
        db=db,
        user=user,
        refresh_token=refresh_token,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent")
    )

    # Set cookies
    set_auth_cookies(response, access_token, refresh_token, csrf_token)

    # Return JSON response (for backwards compatibility)
    user_response = UserResponse(
        id=user.id,
        email=user.email,
        created_at=user.created_at
    )

    return {
        "access_token": access_token,  # Legacy clients use this
        "token_type": "bearer",
        "user": user_response.model_dump(),
        "message": "Login successful. Cookies set for secure authentication."
    }


@router.post("/refresh")
async def refresh_token(
    response: Response,
    refresh_token: Optional[str] = Cookie(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Refresh access token using refresh token from httpOnly cookie.

    Returns new access token in cookie and optionally rotates refresh token.
    """
    if not refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing"
        )

    # Validate refresh token exists in database
    hashed = hash_token(refresh_token)
    result = await db.execute(
        select(UserSession)
        .where(UserSession.session_token == hashed)
        .where(UserSession.expires_at > datetime.now())
    )
    session = result.scalar_one_or_none()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )

    # Get user
    user_result = await db.execute(select(User).where(User.id == session.user_id))
    user = user_result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )

    # Create new access token
    new_access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id}
    )

    # Optionally rotate refresh token
    new_refresh_token = refresh_token  # Keep same by default
    if settings.ENABLE_SESSION_ROTATION:
        new_refresh_token = create_refresh_token()
        await SessionManager.rotate_session(db, session, new_refresh_token)

    # Create new CSRF token
    new_csrf_token = create_csrf_token()

    # Update cookies
    set_auth_cookies(response, new_access_token, new_refresh_token, new_csrf_token)

    return {
        "message": "Token refreshed successfully",
        "user": UserResponse(
            id=user.id,
            email=user.email,
            created_at=user.created_at
        ).model_dump()
    }


@router.post("/logout")
async def logout_user(
    response: Response,
    refresh_token: Optional[str] = Cookie(None),
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Logout user by revoking session and clearing cookies.
    """
    # Revoke session if refresh token provided
    if refresh_token:
        hashed = hash_token(refresh_token)

        result = await db.execute(
            select(UserSession)
            .where(UserSession.user_id == current_user.id)
            .where(UserSession.session_token == hashed)
        )
        session = result.scalar_one_or_none()

        if session:
            await SessionManager.revoke_session(db, session.id)

    # Clear cookies
    clear_auth_cookies(response)

    return {"message": "Logged out successfully"}


@router.post("/logout-all")
async def logout_all_devices(
    response: Response,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Logout from all devices by revoking all user sessions.
    """
    count = await SessionManager.revoke_all_sessions(db, current_user.id)

    # Clear cookies on this device
    clear_auth_cookies(response)

    return {
        "message": f"Logged out from {count} device(s) successfully"
    }


# ============= Profile Endpoints =============

@router.get("/profile", response_model=UserProfileResponse)
async def get_user_profile(
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current user's profile information."""
    result = await db.execute(select(UserProfile).filter(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )

    return UserProfileResponse(
        user_id=profile.user_id,
        email=current_user.email,
        software_background=profile.software_background,
        hardware_background=profile.hardware_background,
        language_preference=profile.language_preference,
        created_at=profile.created_at,
        updated_at=profile.updated_at
    )


@router.put("/profile", response_model=UserProfileResponse)
async def update_user_profile(
    profile_data: UserProfileCreate,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's profile information."""
    result = await db.execute(select(UserProfile).filter(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )

    # Update profile fields
    profile.software_background = profile_data.software_background
    profile.hardware_background = profile_data.hardware_background
    profile.language_preference = profile_data.language_preference

    await db.commit()
    await db.refresh(profile)

    return UserProfileResponse(
        user_id=profile.user_id,
        email=current_user.email,
        software_background=profile.software_background,
        hardware_background=profile.hardware_background,
        language_preference=profile.language_preference,
        created_at=profile.created_at,
        updated_at=profile.updated_at
    )
