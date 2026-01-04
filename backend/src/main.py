"""
FastAPI main application entry point.
Configures middleware, CORS, rate limiting, and routes.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from src.config import settings
from src.db.session import init_db, close_db


# Lifespan context manager for startup/shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle application startup and shutdown events."""
    # Startup
    print(" Starting Physical AI Book API...")
    await init_db()
    print(" Database initialized")
    yield
    # Shutdown
    print(" Shutting down...")
    await close_db()
    print(" Database connections closed")


# Initialize FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API for Physical AI & Humanoid Robotics Interactive Online Book",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure CORS - Must be added FIRST (middleware is executed in reverse order)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,  # Required for cookies
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["Content-Type", "Authorization", settings.CSRF_HEADER_NAME],  # Be specific
    expose_headers=["Content-Type"],
    max_age=600,
)

# Add CSRF protection middleware
if settings.ENABLE_SECURITY_HEADERS:
    from src.middleware.csrf import CSRFMiddleware
    app.add_middleware(CSRFMiddleware)

# Configure rate limiter
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[f"{settings.RATE_LIMIT_PER_MINUTE}/minute"],
    storage_uri=settings.REDIS_URL if settings.ENABLE_RATE_LIMITING else "memory://",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

if settings.ENABLE_RATE_LIMITING:
    app.add_middleware(SlowAPIMiddleware)


# Security headers middleware
@app.middleware("http")
async def add_security_headers(request, call_next):
    """Add security headers to all responses."""
    response = await call_next(request)

    if settings.ENABLE_SECURITY_HEADERS:
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"

        # Only add HSTS if using HTTPS
        if settings.COOKIE_SECURE:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

    return response


# Root endpoint
@app.get("/")
async def root():
    """API root endpoint with health check."""
    return {
        "message": "Physical AI & Humanoid Robotics Book API",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {"status": "healthy", "environment": settings.ENVIRONMENT}


# Import and include routers
from src.api import chat, auth, translation, personalization

app.include_router(chat.router, prefix=f"{settings.API_V1_PREFIX}/chat", tags=["Chat"])
app.include_router(auth.router, prefix=f"{settings.API_V1_PREFIX}/auth", tags=["Authentication"])
app.include_router(translation.router, prefix=f"{settings.API_V1_PREFIX}/translate", tags=["Translation"])
app.include_router(personalization.router, prefix=f"{settings.API_V1_PREFIX}/personalize", tags=["Personalization"])


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
