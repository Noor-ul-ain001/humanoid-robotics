"""
Pydantic schemas for chat/RAG endpoints.
"""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime


class Citation(BaseModel):
    """Citation information for RAG responses."""
    source: str = Field(..., description="Source file path (e.g., 'module1/week1.md')")
    module: str = Field(..., description="Module name")
    chapter: str = Field(..., description="Chapter title")


class ChatRequest(BaseModel):
    """Request model for chat query."""
    question: str = Field(..., min_length=1, max_length=2000, description="User's question")
    conversation_id: Optional[str] = Field(None, description="Existing conversation ID for context")
    model: Optional[str] = Field(None, description="AI model to use (defaults to free tier optimized model)")


class ChatResponse(BaseModel):
    """Response model for chat query."""
    answer: str = Field(..., description="AI-generated answer")
    citations: List[Citation] = Field(default_factory=list, description="Sources used")
    conversation_id: Optional[str] = Field(None, description="Conversation ID")
    context_used: int = Field(..., description="Number of context chunks used")
    model: str = Field(..., description="Model used for generation")


class Message(BaseModel):
    """Individual message in a conversation."""
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")
    created_at: datetime = Field(..., description="Message timestamp")


class ConversationCreate(BaseModel):
    """Create new conversation."""
    title: Optional[str] = Field(None, max_length=255, description="Conversation title")


class ConversationResponse(BaseModel):
    """Conversation metadata."""
    id: str
    user_id: str
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    message_count: int = 0


class ConversationDetail(BaseModel):
    """Full conversation with messages."""
    id: str
    user_id: str
    title: Optional[str]
    messages: List[Message]
    created_at: datetime
    updated_at: datetime
