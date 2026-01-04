"""
Qdrant client wrapper for vector database operations.
"""
from typing import List, Optional
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct, ScoredPoint

from src.config import settings


class QdrantManager:
    """Manager for Qdrant vector database operations."""

    def __init__(self):
        """Initialize Qdrant client."""
        self.client = QdrantClient(
            url=settings.QDRANT_URL,
            api_key=settings.QDRANT_API_KEY,
        )
        self.collection_name = settings.QDRANT_COLLECTION

    def create_collection(self, vector_size: int = 1536, distance: Distance = Distance.COSINE):
        """
        Create a new collection in Qdrant.

        Args:
            vector_size: Dimension of vectors (default 1536 for OpenAI text-embedding-3-small)
            distance: Distance metric (COSINE, EUCLID, DOT)
        """
        try:
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(size=vector_size, distance=distance),
            )
            print(f"✅ Created collection: {self.collection_name}")
        except Exception as e:
            print(f"⚠️  Collection may already exist: {e}")

    def collection_exists(self) -> bool:
        """Check if collection exists."""
        try:
            collections = self.client.get_collections().collections
            return any(c.name == self.collection_name for c in collections)
        except Exception:
            return False

    def upsert_points(self, points: List[PointStruct]):
        """
        Upload or update points in the collection.

        Args:
            points: List of PointStruct objects with id, vector, and payload
        """
        self.client.upsert(
            collection_name=self.collection_name,
            points=points,
        )

    def search(
        self,
        query_vector: List[float],
        limit: int = 5,
        score_threshold: Optional[float] = 0.7,
    ) -> List[ScoredPoint]:
        """
        Search for similar vectors in the collection.

        Args:
            query_vector: Query embedding vector
            limit: Maximum number of results to return
            score_threshold: Minimum similarity score (0.0-1.0)

        Returns:
            List of ScoredPoint objects with id, score, and payload
        """
        return self.client.search(
            collection_name=self.collection_name,
            query_vector=query_vector,
            limit=limit,
            score_threshold=score_threshold,
        )

    def get_collection_info(self):
        """Get collection information and statistics."""
        return self.client.get_collection(collection_name=self.collection_name)

    def delete_collection(self):
        """Delete the collection (use with caution!)."""
        self.client.delete_collection(collection_name=self.collection_name)
        print(f"🗑️  Deleted collection: {self.collection_name}")


# Global instance
qdrant_manager = QdrantManager()


def get_qdrant_client() -> QdrantClient:
    """Get the raw Qdrant client instance for direct operations."""
    return qdrant_manager.client
