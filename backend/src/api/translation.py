"""
Translation API endpoints for translating content to Urdu.
Uses Groq or Google Translate API for translation with caching.
"""
from datetime import datetime
from typing import Optional
import hashlib
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import groq
# Note: googletrans has issues with newer versions, so we'll use a fallback approach
# For now, we'll focus on Groq as the primary translation method

from src.db.session import get_db
from src.models.content import TranslationCache
from src.config import settings
from src.auth.middleware import AuthManager
from src.models.user import User


router = APIRouter()


class TranslateRequest(BaseModel):
    """Request model for content translation."""
    content: str = Field(..., min_length=1, max_length=10000, description="Content to translate")
    source_language: str = Field(default="en", description="Source language code (default: en)")
    target_language: str = Field(default="ur", description="Target language code (default: ur)")


class TranslateResponse(BaseModel):
    """Response model for translation."""
    original_content: str
    translated_content: str
    source_language: str
    target_language: str
    cached: bool = Field(description="Whether the translation was retrieved from cache")


def generate_content_hash(content: str, source_lang: str, target_lang: str) -> str:
    """Generate hash for content to use as cache key."""
    content_to_hash = f"{content}{source_lang}{target_lang}"
    return hashlib.md5(content_to_hash.encode()).hexdigest()


async def translate_content_groq(content: str, source_lang: str = "en", target_lang: str = "ur") -> str:
    """Translate content using Groq API."""
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ API key not configured")
    
    client = groq.Groq(api_key=settings.GROQ_API_KEY)
    
    try:
        # Create a prompt to translate the content to Urdu
        prompt = f"Translate the following text to {target_lang} language:\n\n{content}"
        
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",  # Using the free tier model
            messages=[
                {"role": "system", "content": f"You are a professional translator. Translate the provided text to {target_lang} accurately while preserving technical terms and formatting."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=2000,
        )
        
        return response.choices[0].message.content
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")


# Google Translate functionality is commented out due to library issues
# async def translate_content_google(content: str, source_lang: str = "en", target_lang: str = "ur") -> str:
#     """Translate content using Google Translate API."""
#     if not settings.GOOGLE_TRANSLATE_API_KEY:
#         raise HTTPException(status_code=500, detail="Google Translate API key not configured")
#
#     try:
#         translator = Translator()
#         result = translator.translate(content, src=source_lang, dest=target_lang)
#         return result.text
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")


async def get_cached_translation(db: AsyncSession, content_hash: str) -> Optional[TranslationCache]:
    """Get cached translation if it exists."""
    result = await db.execute(
        select(TranslationCache).filter(TranslationCache.content_hash == content_hash)
    )
    return result.scalar_one_or_none()


async def cache_translation(
    db: AsyncSession, 
    content_hash: str, 
    source_lang: str, 
    target_lang: str, 
    translated_content: str,
    api_used: str
) -> TranslationCache:
    """Cache the translation."""
    translation_cache = TranslationCache(
        content_hash=content_hash,
        source_language=source_lang,
        target_language=target_lang,
        translated_content={"content": translated_content},  # Store as JSON
        translation_api=api_used
    )
    
    db.add(translation_cache)
    await db.commit()
    await db.refresh(translation_cache)
    
    return translation_cache


@router.post("/translate", response_model=TranslateResponse)
async def translate_content(
    request: TranslateRequest,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Translate content to target language with caching."""
    # Generate hash for caching
    content_hash = generate_content_hash(request.content, request.source_language, request.target_language)
    
    # Check if translation is already cached
    cached_translation = await get_cached_translation(db, content_hash)
    
    if cached_translation:
        # Update access count and timestamp
        cached_translation.accessed_at = datetime.utcnow()
        cached_translation.access_count += 1
        await db.commit()
        
        return TranslateResponse(
            original_content=request.content,
            translated_content=cached_translation.translated_content["content"],
            source_language=request.source_language,
            target_language=request.target_language,
            cached=True
        )
    
    # Perform translation using available API
    translated_content = ""
    api_used = ""

    # Use Groq for translation (our primary method)
    if settings.GROQ_API_KEY:
        translated_content = await translate_content_groq(
            request.content,
            request.source_language,
            request.target_language
        )
        api_used = "groq-llama3"
    else:
        raise HTTPException(
            status_code=500,
            detail="No translation API configured. Please set GROQ_API_KEY"
        )
    
    # Cache the translation
    await cache_translation(
        db, 
        content_hash, 
        request.source_language, 
        request.target_language, 
        translated_content,
        api_used
    )
    
    return TranslateResponse(
        original_content=request.content,
        translated_content=translated_content,
        source_language=request.source_language,
        target_language=request.target_language,
        cached=False
    )


@router.get("/translate/cache/{content_hash}")
async def get_cached_translation_by_hash(
    content_hash: str,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get cached translation by content hash."""
    cached_translation = await get_cached_translation(db, content_hash)
    
    if not cached_translation:
        raise HTTPException(status_code=404, detail="Cached translation not found")
    
    # Update access count and timestamp
    cached_translation.accessed_at = datetime.utcnow()
    cached_translation.access_count += 1
    await db.commit()
    
    return {
        "content_hash": cached_translation.content_hash,
        "source_language": cached_translation.source_language,
        "target_language": cached_translation.target_language,
        "translated_content": cached_translation.translated_content,
        "translation_api": cached_translation.translation_api,
        "created_at": cached_translation.created_at,
        "accessed_at": cached_translation.accessed_at,
        "access_count": cached_translation.access_count
    }