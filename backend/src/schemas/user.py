"""
Pydantic schemas for user authentication and profile management.
"""
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class UserResponse(BaseModel):
    """Response model for user information."""
    id: str
    email: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserProfileCreate(BaseModel):
    """Request model for creating/updating user profile."""
    software_background: List[str] = Field(default_factory=list, description="User's software background")
    hardware_background: List[str] = Field(default_factory=list, description="User's hardware background")
    language_preference: str = Field(default="en", description="Preferred language (default: en)")


class UserProfileResponse(BaseModel):
    """Response model for user profile."""
    user_id: str
    email: str  # User's email address
    software_background: List[str]
    hardware_background: List[str]
    language_preference: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True