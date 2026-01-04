"""
Chat API endpoints for RAG-powered chatbot.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime

from src.schemas.chat import (
    ChatRequest, ChatResponse, ConversationCreate,
    ConversationResponse, ConversationDetail, Message
)
from src.services.rag_service import rag_service
from src.db.session import get_db
from src.config import settings
from src.models.conversation import ChatConversation, ChatMessage
from src.auth.middleware import AuthManager
from src.models.user import User

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)


@router.post("/query", response_model=ChatResponse)
@limiter.limit("10/minute")
async def chat_query(
    request: Request,  # Required for rate limiting
    data: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    One-off RAG query without conversation persistence.
    Perfect for selected-text queries or quick questions.

    Rate limit: 10 requests per minute per IP.
    """
    try:
        # Perform RAG query
        # Use model from request if provided, otherwise default to free tier optimized model
        model = data.model or "llama-3.1-8b-instant"

        print(f"📝 Received query: {data.question[:50]}...")

        response = await rag_service.query(
            question=data.question,
            conversation_history=None,  # No history for one-off queries
            top_k=5,
            model=model,
        )

        print(f"✅ Query successful, returning response")

        return ChatResponse(
            answer=response["answer"],
            citations=[
                {"source": c["source"], "module": c["module"], "chapter": c["chapter"]}
                for c in response.get("citations", [])
            ],
            conversation_id=None,
            context_used=response.get("context_used", 0),
            model=response.get("model", "llama-3.3-70b-versatile"),
        )

    except Exception as e:
        import traceback
        print(f"❌ Query failed with error: {str(e)}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Query failed: {str(e)}")


@router.post("/conversations", response_model=ConversationResponse)
@limiter.limit("10/minute")
async def create_conversation(
    request: Request,  # Keep the request parameter for rate limiting
    data: ConversationCreate,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new conversation thread for authenticated user.
    """
    conversation = ChatConversation(
        user_id=current_user.id,
        title=data.title or f"Conversation {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}",
    )

    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)

    return ConversationResponse(
        id=conversation.id,
        user_id=conversation.user_id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        message_count=0,
    )


@router.get("/conversations", response_model=List[ConversationResponse])
@limiter.limit("30/minute")
async def list_conversations(
    request: Request,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20,
):
    """
    List authenticated user's conversations with message counts.
    """
    result = await db.execute(
        select(ChatConversation)
        .where(ChatConversation.user_id == current_user.id)
        .where(ChatConversation.is_archived == False)
        .order_by(ChatConversation.updated_at.desc())
        .offset(skip)
        .limit(limit)
    )
    conversations = result.scalars().all()

    # Get message counts
    response = []
    for conv in conversations:
        msg_count_result = await db.execute(
            select(func.count(ChatMessage.id))
            .where(ChatMessage.conversation_id == conv.id)
        )
        msg_count = msg_count_result.scalar()

        response.append(ConversationResponse(
            id=conv.id,
            user_id=conv.user_id,
            title=conv.title,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            message_count=msg_count,
        ))

    return response


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
@limiter.limit("30/minute")
async def get_conversation(
    request: Request,
    conversation_id: str,
    current_user: User = Depends(AuthManager.get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get conversation with all messages for authenticated user."""
    result = await db.execute(
        select(ChatConversation)
        .where(ChatConversation.id == conversation_id)
        .where(ChatConversation.user_id == current_user.id)  # Ensure user owns the conversation
    )
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found or access denied")

    # Get messages
    msg_result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation_id)
        .order_by(ChatMessage.created_at)
    )
    messages = msg_result.scalars().all()

    return ConversationDetail(
        id=conversation.id,
        user_id=conversation.user_id,
        title=conversation.title,
        messages=[
            Message(
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at,
            )
            for msg in messages
        ],
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
    )


@router.get("/health")
async def chat_health():
    """Health check for chat service."""
    return {
        "status": "online",
        "service": "chat",
        "qdrant_collection": settings.QDRANT_COLLECTION,
    }
