"""
CSRF protection middleware using double-submit cookie pattern.
Protects all state-changing requests (POST, PUT, DELETE, PATCH).
"""
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

from src.config import settings
from src.auth.utils import verify_csrf_token


class CSRFMiddleware(BaseHTTPMiddleware):
    """
    CSRF protection using double-submit cookie pattern.

    Validates that CSRF token in cookie matches token in header
    for all state-changing requests. GET, HEAD, and OPTIONS requests
    are exempt, as are certain authentication endpoints.
    """

    # Paths exempt from CSRF protection
    EXEMPT_PATHS = [
        "/api/v1/auth/login",
        "/api/v1/auth/register",
        "/docs",
        "/redoc",
        "/openapi.json",
        "/health",
        "/",
    ]

    # HTTP methods that don't change state (CSRF not needed)
    SAFE_METHODS = ["GET", "HEAD", "OPTIONS"]

    async def dispatch(self, request: Request, call_next):
        """
        Check CSRF token for state-changing requests.

        Args:
            request: Incoming HTTP request
            call_next: Next middleware/handler in chain

        Returns:
            Response from next handler

        Raises:
            HTTPException: If CSRF validation fails
        """
        # Skip CSRF check for safe methods
        if request.method in self.SAFE_METHODS:
            return await call_next(request)

        # Skip CSRF check for exempt paths
        request_path = request.url.path
        if any(request_path.startswith(path) for path in self.EXEMPT_PATHS):
            return await call_next(request)

        # Get CSRF tokens
        cookie_token = request.cookies.get(settings.CSRF_COOKIE_NAME)
        header_token = request.headers.get(settings.CSRF_HEADER_NAME)

        # Validate CSRF tokens exist
        if not cookie_token or not header_token:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF token missing. Include CSRF token in both cookie and X-CSRF-Token header."
            )

        # Validate CSRF tokens match (double-submit pattern)
        if not verify_csrf_token(cookie_token, header_token):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="CSRF token invalid or mismatch between cookie and header."
            )

        # CSRF validation passed, continue to handler
        return await call_next(request)
