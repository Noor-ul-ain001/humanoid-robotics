"""
Content-related models: BookContentMetadata and TranslationCache.
"""
import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text, JSON

from src.db.session import Base


class BookContentMetadata(Base):
    """Metadata for book content chunks (vectors stored in Qdrant)."""

    __tablename__ = "book_content_metadata"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    qdrant_point_id = Column(String, unique=True, nullable=False)  # Matches Qdrant vector ID
    module_name = Column(String(100), nullable=False, index=True)
    week_number = Column(Integer, nullable=True)
    chapter_title = Column(String(255), nullable=False)
    section_title = Column(String(255), nullable=True)
    source_file_path = Column(Text, nullable=False)
    chunk_index = Column(Integer, nullable=False)
    chunk_text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class TranslationCache(Base):
    """Cache for translated chapters to reduce API costs."""

    __tablename__ = "translation_cache"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    content_hash = Column(String(64), unique=True, nullable=False, index=True)  # MD5 of source content
    source_language = Column(String(10), nullable=False, default="en")
    target_language = Column(String(10), nullable=False, default="ur")
    translated_content = Column(JSON, nullable=False)  # {"title": "...", "body": "...", "metadata": {...}}
    translation_api = Column(String(50), nullable=False)  # "groq-llama3" or "google-translate"
    created_at = Column(DateTime, default=datetime.utcnow)
    accessed_at = Column(DateTime, default=datetime.utcnow, index=True)
    access_count = Column(Integer, default=1)


class PersonalizationCache(Base):
    """Cache for personalized content based on user profiles."""

    __tablename__ = "personalization_cache"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    content_hash = Column(String(64), nullable=False, index=True)  # MD5 of source content
    user_id = Column(String, nullable=False, index=True)  # User ID for personalization
    profile_hash = Column(String(64), nullable=False, index=True)  # Hash of user's profile (software + hardware background)
    personalized_content = Column(JSON, nullable=False)  # {"content": "...", "metadata": {...}}
    personalization_api = Column(String(50), nullable=False)  # "groq-llama3" or "gemini"
    created_at = Column(DateTime, default=datetime.utcnow)
    accessed_at = Column(DateTime, default=datetime.utcnow, index=True)
    access_count = Column(Integer, default=1)
