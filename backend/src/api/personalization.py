"""
Personalization API endpoints for adapting content based on user profiles.
Uses Groq or Gemini API for intelligent content personalization with caching.
"""
from datetime import datetime
from typing import Optional
import hashlib
import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
import groq
import google.generativeai as genai

from src.db.session import get_db
from src.models.content import PersonalizationCache
from src.models.user import User, UserProfile
from src.config import settings
from src.auth.middleware import AuthManager
from src.schemas.personalization import PersonalizeRequest, PersonalizeResponse, UserProfileData


router = APIRouter()


def generate_profile_hash(software_bg: list, hardware_bg: list) -> str:
    """Generate hash for user profile to use as cache key."""
    profile_data = {
        "software": sorted(software_bg),
        "hardware": sorted(hardware_bg)
    }
    profile_str = json.dumps(profile_data, sort_keys=True)
    return hashlib.md5(profile_str.encode()).hexdigest()


def generate_content_hash(content: str) -> str:
    """Generate hash for content to use as cache key."""
    return hashlib.md5(content.encode()).hexdigest()


async def personalize_content_groq(
    content: str,
    software_background: list,
    hardware_background: list
) -> tuple[str, dict]:
    """
    Personalize content using Groq API based on user's background.
    Returns (personalized_content, personalization_summary)
    """
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ API key not configured")

    client = groq.Groq(api_key=settings.GROQ_API_KEY)

    try:
        # Build personalization context
        context_parts = []

        # Software background context
        if software_background:
            sw_str = ", ".join(software_background)
            context_parts.append(f"Software background: {sw_str}")
        else:
            context_parts.append("Software background: Beginner (no prior experience)")

        # Hardware background context
        if hardware_background:
            hw_str = ", ".join(hardware_background)
            context_parts.append(f"Hardware available: {hw_str}")
        else:
            context_parts.append("Hardware available: Limited (no specialized hardware)")

        context = "\n".join(context_parts)

        # Create personalization prompt
        system_prompt = f"""You are an expert educational content personalizer for a Physical AI & Humanoid Robotics course.

User Profile:
{context}

Your task is to adapt the provided course content to match the user's background:

**Personalization Rules:**

1. **For Software Background:**
   - If user lacks Python: Add Python basics sections with installation steps and simple examples
   - If user lacks C++: Explain C++ concepts when they appear, suggest Python alternatives
   - If user lacks ROS/ROS2: Add ROS fundamentals, explain ROS concepts in detail
   - If user is advanced: Skip basics, add advanced topics and optimization techniques

2. **For Hardware Background:**
   - If no GPU: Suggest cloud alternatives (Google Colab, NVIDIA Omniverse Cloud), emphasize simulation
   - If no Jetson: Focus on desktop development and simulation, mention Jetson as optional
   - If no Robot: Emphasize simulation workflows, suggest low-cost alternatives
   - If has hardware: Add deployment notes, optimization tips, troubleshooting guides

3. **Platform-Specific:**
   - Auto-detect and add platform-specific installation notes (Windows/Linux/Mac)
   - Provide alternative commands for different OS

4. **Keep Technical Accuracy:**
   - Preserve all code examples and technical terms
   - Maintain markdown formatting
   - Add explanations WITHOUT removing original content
   - Use clear section headers like "### For Beginners:", "### Cloud Alternative:", etc.

Return ONLY the personalized markdown content. Do NOT add meta-commentary."""

        user_prompt = f"Personalize this course content:\n\n{content}"

        response = client.chat.completions.create(
            model="llama-3.1-70b-versatile",  # Using more capable model for better personalization
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.4,
            max_tokens=4000,
        )

        personalized_content = response.choices[0].message.content

        # Generate summary of changes
        summary = {
            "software_adaptations": [],
            "hardware_adaptations": [],
            "additional_sections": []
        }

        # Analyze what was added based on background
        if not software_background or "python" not in [x.lower() for x in software_background]:
            summary["software_adaptations"].append("Added Python basics and installation guide")

        if not software_background or "ros2" not in [x.lower() for x in software_background]:
            summary["software_adaptations"].append("Added ROS 2 fundamentals and concepts")

        if not hardware_background or "gpu" not in [x.lower() for x in hardware_background]:
            summary["hardware_adaptations"].append("Added cloud computing alternatives")

        if not hardware_background or "jetson" not in [x.lower() for x in hardware_background]:
            summary["hardware_adaptations"].append("Focused on simulation-first workflow")

        return personalized_content, summary

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Personalization failed: {str(e)}")


async def personalize_content_gemini(
    content: str,
    software_background: list,
    hardware_background: list
) -> tuple[str, dict]:
    """
    Personalize content using Gemini API based on user's background.
    Returns (personalized_content, personalization_summary)
    """
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')

        # Build personalization context (same as Groq)
        context_parts = []

        if software_background:
            sw_str = ", ".join(software_background)
            context_parts.append(f"Software background: {sw_str}")
        else:
            context_parts.append("Software background: Beginner (no prior experience)")

        if hardware_background:
            hw_str = ", ".join(hardware_background)
            context_parts.append(f"Hardware available: {hw_str}")
        else:
            context_parts.append("Hardware available: Limited (no specialized hardware)")

        context = "\n".join(context_parts)

        prompt = f"""You are an expert educational content personalizer for a Physical AI & Humanoid Robotics course.

User Profile:
{context}

Personalize the following course content based on the user's background:
- Add beginner explanations if they lack experience
- Suggest cloud alternatives if they lack hardware
- Add platform-specific notes
- Preserve all technical accuracy and markdown formatting

Content to personalize:
{content}

Return ONLY the personalized markdown content."""

        response = model.generate_content(prompt)
        personalized_content = response.text

        # Generate summary (same logic as Groq)
        summary = {
            "software_adaptations": [],
            "hardware_adaptations": [],
        }

        if not software_background or "python" not in [x.lower() for x in software_background]:
            summary["software_adaptations"].append("Added Python basics")

        if not hardware_background or "gpu" not in [x.lower() for x in hardware_background]:
            summary["hardware_adaptations"].append("Added cloud alternatives")

        return personalized_content, summary

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Personalization failed: {str(e)}")


async def get_user_profile(db: AsyncSession, user_id: str) -> Optional[UserProfile]:
    """Get user's profile from database."""
    result = await db.execute(
        select(UserProfile).filter(UserProfile.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def get_cached_personalization(
    db: AsyncSession,
    content_hash: str,
    user_id: str,
    profile_hash: str
) -> Optional[PersonalizationCache]:
    """Get cached personalization if it exists for this user and profile."""
    result = await db.execute(
        select(PersonalizationCache).filter(
            and_(
                PersonalizationCache.content_hash == content_hash,
                PersonalizationCache.user_id == user_id,
                PersonalizationCache.profile_hash == profile_hash
            )
        )
    )
    return result.scalar_one_or_none()


async def cache_personalization(
    db: AsyncSession,
    content_hash: str,
    user_id: str,
    profile_hash: str,
    personalized_content: str,
    api_used: str,
    summary: dict
) -> PersonalizationCache:
    """Cache the personalized content."""
    personalization_cache = PersonalizationCache(
        content_hash=content_hash,
        user_id=user_id,
        profile_hash=profile_hash,
        personalized_content={"content": personalized_content, "summary": summary},
        personalization_api=api_used
    )

    db.add(personalization_cache)
    await db.commit()
    await db.refresh(personalization_cache)

    return personalization_cache


@router.post("/chapter", response_model=PersonalizeResponse)
async def personalize_chapter(
    request: PersonalizeRequest,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Personalize content based on user's software and hardware background.
    Uses caching to reduce API calls.
    """
    # Get user's profile
    user_profile = await get_user_profile(db, current_user.id)

    if not user_profile:
        raise HTTPException(
            status_code=404,
            detail="User profile not found. Please complete your profile first."
        )

    # Extract background data
    software_bg = user_profile.software_background or []
    hardware_bg = user_profile.hardware_background or []

    # Generate hashes for caching
    content_hash = generate_content_hash(request.content)
    profile_hash = generate_profile_hash(software_bg, hardware_bg)

    # Check if personalization is already cached
    cached_personalization = await get_cached_personalization(
        db, content_hash, current_user.id, profile_hash
    )

    if cached_personalization:
        # Update access count and timestamp
        cached_personalization.accessed_at = datetime.utcnow()
        cached_personalization.access_count += 1
        await db.commit()

        return PersonalizeResponse(
            original_content=request.content,
            personalized_content=cached_personalization.personalized_content["content"],
            user_profile={
                "software_background": software_bg,
                "hardware_background": hardware_bg
            },
            cached=True,
            personalization_summary=cached_personalization.personalized_content.get("summary")
        )

    # Perform personalization using available API
    personalized_content = ""
    summary = {}
    api_used = ""

    # Try Groq first (primary method)
    if settings.GROQ_API_KEY:
        personalized_content, summary = await personalize_content_groq(
            request.content,
            software_bg,
            hardware_bg
        )
        api_used = "groq-llama3.1"
    elif settings.GEMINI_API_KEY:
        personalized_content, summary = await personalize_content_gemini(
            request.content,
            software_bg,
            hardware_bg
        )
        api_used = "gemini-1.5"
    else:
        raise HTTPException(
            status_code=500,
            detail="No personalization API configured. Please set GROQ_API_KEY or GEMINI_API_KEY"
        )

    # Cache the personalization
    await cache_personalization(
        db,
        content_hash,
        current_user.id,
        profile_hash,
        personalized_content,
        api_used,
        summary
    )

    return PersonalizeResponse(
        original_content=request.content,
        personalized_content=personalized_content,
        user_profile={
            "software_background": software_bg,
            "hardware_background": hardware_bg
        },
        cached=False,
        personalization_summary=summary
    )


@router.get("/profile")
async def get_profile_for_personalization(
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's profile data for personalization."""
    user_profile = await get_user_profile(db, current_user.id)

    if not user_profile:
        return {
            "software_background": [],
            "hardware_background": [],
            "has_profile": False
        }

    return {
        "software_background": user_profile.software_background or [],
        "hardware_background": user_profile.hardware_background or [],
        "has_profile": True
    }


@router.delete("/cache")
async def clear_personalization_cache(
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Clear all cached personalizations for the current user."""
    result = await db.execute(
        select(PersonalizationCache).filter(PersonalizationCache.user_id == current_user.id)
    )
    cached_items = result.scalars().all()

    count = len(cached_items)

    for item in cached_items:
        await db.delete(item)

    await db.commit()

    return {
        "message": f"Cleared {count} cached personalization(s)",
        "count": count
    }
