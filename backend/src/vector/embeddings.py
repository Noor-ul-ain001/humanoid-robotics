"""
Embedding generation and text chunking utilities.
"""
import tiktoken
from typing import List
from openai import AsyncOpenAI
import google.generativeai as genai

from src.config import settings


# Initialize Google Gemini for embeddings (free API)
gemini_client = None
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    gemini_client = genai

# Fallback to OpenAI if available
openai_client = None
try:
    openai_api_key = getattr(settings, 'OPENAI_API_KEY', None)
    if openai_api_key:
        openai_client = AsyncOpenAI(api_key=openai_api_key)
except Exception:
    pass


def chunk_text(
    text: str,
    chunk_size: int = 600,
    overlap: int = 100,
    encoding_name: str = "cl100k_base"
) -> List[str]:
    """
    Split text into overlapping chunks by token count.

    Args:
        text: Input text to chunk
        chunk_size: Target size of each chunk in tokens
        overlap: Number of overlapping tokens between chunks
        encoding_name: Tokenizer encoding (cl100k_base for GPT-4)

    Returns:
        List of text chunks
    """
    try:
        encoding = tiktoken.get_encoding(encoding_name)
    except Exception:
        # Fallback to splitting by characters if tiktoken fails
        chunk_chars = chunk_size * 4  # Rough estimate: 1 token ≈ 4 characters
        overlap_chars = overlap * 4
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_chars
            chunks.append(text[start:end])
            start += (chunk_chars - overlap_chars)
        return chunks

    tokens = encoding.encode(text)
    chunks = []

    start = 0
    while start < len(tokens):
        end = start + chunk_size
        chunk_tokens = tokens[start:end]
        chunk_text = encoding.decode(chunk_tokens)
        chunks.append(chunk_text)
        start += (chunk_size - overlap)

    return chunks


async def generate_embedding(text: str, model: str = "text-embedding-3-small") -> List[float]:
    """
    Generate embedding vector for text.

    Priority order:
    1. Google Gemini API (free, if available)
    2. OpenAI API (if available)
    3. Zero vector fallback

    Args:
        text: Input text to embed
        model: Embedding model name

    Returns:
        List of floats representing the embedding vector (1024 dimensions for Qdrant)
    """
    # Try Google Gemini first (free API)
    if gemini_client:
        try:
            result = gemini_client.embed_content(
                model="models/text-embedding-004",
                content=text,
                task_type="retrieval_document",
            )
            embedding = result['embedding']

            # Ensure 1024 dimensions for Qdrant
            target_dim = 1024
            if len(embedding) < target_dim:
                embedding.extend([0.0] * (target_dim - len(embedding)))
            elif len(embedding) > target_dim:
                embedding = embedding[:target_dim]

            return embedding
        except Exception as e:
            print(f"⚠️  Gemini embedding failed: {e}, falling back to OpenAI")

    # Try OpenAI if client is available
    if openai_client:
        try:
            response = await openai_client.embeddings.create(
                model=model,
                input=text,
            )
            embedding = response.data[0].embedding

            # Ensure 1024 dimensions
            target_dim = 1024
            if len(embedding) < target_dim:
                embedding.extend([0.0] * (target_dim - len(embedding)))
            elif len(embedding) > target_dim:
                embedding = embedding[:target_dim]

            return embedding
        except Exception as e:
            print(f"⚠️  OpenAI embedding failed: {e}")

    # Last resort: return zero vector
    print("⚠️  No embedding API available, using zero vector")
    return [0.0] * 1024


async def generate_embeddings_batch(texts: List[str], model: str = "text-embedding-3-small") -> List[List[float]]:
    """
    Generate embeddings for multiple texts in a batch.

    Args:
        texts: List of input texts
        model: Embedding model name

    Returns:
        List of embedding vectors (1024 dimensions each)
    """
    # Try Google Gemini first
    if gemini_client:
        try:
            embeddings = []
            for text in texts:
                result = gemini_client.embed_content(
                    model="models/text-embedding-004",
                    content=text,
                    task_type="retrieval_document",
                )
                embedding = result['embedding']

                # Ensure 1024 dimensions
                target_dim = 1024
                if len(embedding) < target_dim:
                    embedding.extend([0.0] * (target_dim - len(embedding)))
                elif len(embedding) > target_dim:
                    embedding = embedding[:target_dim]

                embeddings.append(embedding)

            return embeddings
        except Exception as e:
            print(f"⚠️  Gemini batch embedding failed: {e}, falling back to OpenAI")

    # Try OpenAI if available
    if openai_client:
        try:
            response = await openai_client.embeddings.create(
                model=model,
                input=texts,
            )
            embeddings = []
            for item in response.data:
                embedding = item.embedding
                # Ensure 1024 dimensions
                target_dim = 1024
                if len(embedding) < target_dim:
                    embedding.extend([0.0] * (target_dim - len(embedding)))
                elif len(embedding) > target_dim:
                    embedding = embedding[:target_dim]
                embeddings.append(embedding)
            return embeddings
        except Exception as e:
            print(f"❌ OpenAI batch embedding failed: {e}")

    # Return zero vectors as fallback
    print("⚠️  No embedding API available, using zero vectors")
    return [[0.0] * 1024 for _ in texts]
