"""
Pydantic schemas for content personalization.
"""
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class PersonalizeRequest(BaseModel):
    """Request model for content personalization."""
    content: str = Field(..., min_length=1, max_length=20000, description="Content to personalize")
    chapter_id: Optional[str] = Field(None, description="Chapter ID for caching")


class PersonalizeResponse(BaseModel):
    """Response model for personalization."""
    original_content: str
    personalized_content: str
    user_profile: dict = Field(description="User's software and hardware background used for personalization")
    cached: bool = Field(description="Whether the personalization was retrieved from cache")
    personalization_summary: Optional[dict] = Field(default=None, description="Summary of personalization changes applied")


class UserProfileData(BaseModel):
    """User profile data for personalization."""
    software_background: List[str] = Field(default_factory=list, description="Software skills: python, cpp, ros2, etc.")
    hardware_background: List[str] = Field(default_factory=list, description="Hardware: gpu, jetson, robot_arm, etc.")
