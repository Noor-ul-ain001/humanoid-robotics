"""
RAG (Retrieval-Augmented Generation) service for chatbot.
Uses Groq for LLM responses and Qdrant for semantic search.
"""
from typing import List, Dict, Any, Optional
from groq import Groq

from src.config import settings
from src.vector.qdrant_client import qdrant_manager
from src.vector.embeddings import generate_embedding


# Initialize Groq client
groq_client = Groq(api_key=settings.GROQ_API_KEY)


class RAGService:
    """Service for retrieval-augmented generation using Groq and Qdrant."""

    def __init__(self):
        self.qdrant = qdrant_manager
        self.groq = groq_client

    async def semantic_search(
        self,
        query: str,
        top_k: int = 5,
        score_threshold: float = 0.7
    ) -> List[Dict[str, Any]]:
        """
        Perform semantic search on book content.

        Args:
            query: User's search query
            top_k: Number of top results to return
            score_threshold: Minimum similarity score (0.0-1.0)

        Returns:
            List of relevant chunks with metadata
        """
        # Generate embedding for query
        query_vector = await generate_embedding(query)

        # Search in Qdrant
        results = self.qdrant.search(
            query_vector=query_vector,
            limit=top_k,
            score_threshold=score_threshold,
        )

        # Format results
        chunks = []
        for result in results:
            chunks.append({
                "text": result.payload.get("chunk_text", ""),
                "source": result.payload.get("source_file_path", ""),
                "module": result.payload.get("module_name", ""),
                "chapter": result.payload.get("chapter_title", ""),
                "similarity": result.score,
            })

        return chunks

    async def generate_response(
        self,
        query: str,
        context_chunks: List[Dict[str, Any]],
        conversation_history: Optional[List[Dict[str, str]]] = None,
        model: str = "llama-3.1-8b-instant"  # Free tier optimized model
    ) -> Dict[str, Any]:
        """
        Generate AI response using Groq with retrieved context.

        Args:
            query: User's question
            context_chunks: Retrieved relevant chunks from Qdrant
            conversation_history: Previous messages in conversation
            model: Groq model to use (using free tier optimized model by default)

        Returns:
            Dictionary with response text and citations
        """
        # Build context string from chunks
        context_text = "\n\n".join([
            f"[Source: {chunk['source']}]\n{chunk['text']}"
            for chunk in context_chunks
        ])

        # Build system prompt
        system_prompt = f"""You are a helpful AI assistant for the Physical AI & Humanoid Robotics online book.
Use the following context from the book to answer the user's question.
If the context doesn't contain relevant information, say so honestly.
Always cite the source of your information.

Context:
{context_text}"""

        # Build messages
        messages = [{"role": "system", "content": system_prompt}]

        # Add conversation history if available
        if conversation_history:
            messages.extend(conversation_history[-10:])  # Keep last 10 messages for context

        # Add current query
        messages.append({"role": "user", "content": query})

        try:
            # Generate response using Groq
            response = self.groq.chat.completions.create(
                model=model,
                messages=messages,
                temperature=0.7,
                max_tokens=800,
                top_p=0.9,
            )

            answer = response.choices[0].message.content

            # Extract citations from context chunks
            citations = [
                {
                    "source": chunk["source"],
                    "module": chunk["module"],
                    "chapter": chunk["chapter"],
                }
                for chunk in context_chunks
            ]

            return {
                "answer": answer,
                "citations": citations,
                "model": model,
                "context_used": len(context_chunks),
            }

        except Exception as e:
            print(f"❌ Groq API error: {e}")
            return {
                "answer": "I apologize, but I'm having trouble generating a response right now. Please try again.",
                "citations": [],
                "model": model,
                "error": str(e),
            }

    async def query(
        self,
        question: str,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        top_k: int = 5,
        model: str = "llama-3.1-8b-instant"  # Free tier optimized model
    ) -> Dict[str, Any]:
        """
        Complete RAG pipeline: search + generate.

        Args:
            question: User's question
            conversation_history: Previous conversation messages
            top_k: Number of context chunks to retrieve
            model: Groq model to use (using free tier optimized model by default)

        Returns:
            Response dictionary with answer and citations
        """
        # Step 1: Semantic search
        relevant_chunks = await self.semantic_search(question, top_k=top_k)

        # Step 2: Generate response
        if not relevant_chunks:
            return {
                "answer": "I couldn't find relevant information in the book to answer your question. Could you rephrase or ask about a specific topic from the course?",
                "citations": [],
                "context_used": 0,
            }

        response = await self.generate_response(
            query=question,
            context_chunks=relevant_chunks,
            conversation_history=conversation_history,
            model=model,
        )

        return response


# Global instance
rag_service = RAGService()
