"""
Script to ingest book content into Qdrant vector database.
Reads markdown files from frontend/docs and creates embeddings.
"""
import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.vector.qdrant_client import qdrant_manager
from src.vector.embeddings import generate_embedding, chunk_text
from src.config import settings
from qdrant_client.models import Distance, VectorParams, PointStruct
import uuid


async def ingest_markdown_file(file_path: Path, module_name: str, chapter_title: str):
    """
    Ingest a single markdown file into Qdrant.

    Args:
        file_path: Path to the markdown file
        module_name: Name of the module (e.g., "Module 1: Foundations")
        chapter_title: Title of the chapter
    """
    print(f"Processing: {file_path.name}")

    # Read file content
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if empty
    if not content.strip():
        print(f"   Skipping empty file")
        return 0

    # Chunk the content
    chunks = chunk_text(content, chunk_size=600, overlap=100)
    print(f"   Created {len(chunks)} chunks")

    # Generate embeddings and create points
    points = []
    for i, chunk in enumerate(chunks):
        # Generate embedding
        embedding = await generate_embedding(chunk)

        # Create point
        point = PointStruct(
            id=str(uuid.uuid4()),
            vector=embedding,
            payload={
                "chunk_text": chunk,
                "source_file_path": str(file_path),
                "module_name": module_name,
                "chapter_title": chapter_title,
                "chunk_index": i,
                "total_chunks": len(chunks),
            }
        )
        points.append(point)

    # Upload to Qdrant
    qdrant_manager.client.upsert(
        collection_name=settings.QDRANT_COLLECTION,
        points=points,
    )

    print(f"   Uploaded {len(points)} chunks to Qdrant")
    return len(points)


async def main():
    """Main ingestion process."""
    print("Starting content ingestion...")
    print(f"Collection: {settings.QDRANT_COLLECTION}")
    print(f"Qdrant URL: {settings.QDRANT_URL}")

    # Check if collection exists
    collections = qdrant_manager.client.get_collections().collections
    collection_names = [c.name for c in collections]

    if settings.QDRANT_COLLECTION in collection_names:
        print(f"WARNING: Collection '{settings.QDRANT_COLLECTION}' already exists!")
        response = input("   Do you want to recreate it? (y/n): ")
        if response.lower() == 'y':
            qdrant_manager.client.delete_collection(settings.QDRANT_COLLECTION)
            print(f"   Deleted existing collection")
        else:
            print("   Adding to existing collection")

    # Create collection if it doesn't exist
    if settings.QDRANT_COLLECTION not in collection_names or response.lower() == 'y':
        print(f"Creating collection: {settings.QDRANT_COLLECTION}")
        qdrant_manager.client.create_collection(
            collection_name=settings.QDRANT_COLLECTION,
            vectors_config=VectorParams(size=1024, distance=Distance.COSINE),
        )
        print(f"   Collection created successfully")

    # Define document structure
    docs_base = Path(__file__).parent.parent.parent / "frontend" / "docs"

    documents = [
        # Introduction
        (docs_base / "intro.md", "Introduction", "Course Overview"),

        # Module 1
        (docs_base / "module1" / "overview.md", "Module 1: Foundations", "Module Overview"),
        (docs_base / "module1" / "week1.md", "Module 1: Foundations", "Week 1: Introduction to Robotics"),
        (docs_base / "module1" / "week2.md", "Module 1: Foundations", "Week 2: ROS 2 Basics"),
        (docs_base / "module1" / "week3.md", "Module 1: Foundations", "Week 3: Robot Kinematics"),

        # Module 2
        (docs_base / "module2" / "overview.md", "Module 2: Perception", "Module Overview"),
        (docs_base / "module2" / "week4.md", "Module 2: Perception", "Week 4: Computer Vision"),
        (docs_base / "module2" / "week5.md", "Module 2: Perception", "Week 5: 3D Vision & Point Clouds"),
        (docs_base / "module2" / "week6.md", "Module 2: Perception", "Week 6: Object Detection"),

        # Module 3
        (docs_base / "module3" / "overview.md", "Module 3: Manipulation", "Module Overview"),
        (docs_base / "module3" / "week7.md", "Module 3: Manipulation", "Week 7: Motion Planning"),
        (docs_base / "module3" / "week8.md", "Module 3: Manipulation", "Week 8: Grasping"),
        (docs_base / "module3" / "week9.md", "Module 3: Manipulation", "Week 9: Force Control"),

        # Module 4
        (docs_base / "module4" / "overview.md", "Module 4: Advanced Topics", "Module Overview"),
        (docs_base / "module4" / "week10.md", "Module 4: Advanced Topics", "Week 10: Humanoid Robotics"),
        (docs_base / "module4" / "week11.md", "Module 4: Advanced Topics", "Week 11: Learning & Adaptation"),
        (docs_base / "module4" / "week12.md", "Module 4: Advanced Topics", "Week 12: Integration"),

        # Additional content
        (docs_base / "hardware.md", "Resources", "Hardware Requirements"),
        (docs_base / "assessments.md", "Resources", "Assessments & Grading"),
        (docs_base / "capstone.md", "Resources", "Capstone Project"),
    ]

    total_chunks = 0
    successful = 0
    failed = 0

    for doc_path, module, chapter in documents:
        if not doc_path.exists():
            print(f"ERROR: File not found: {doc_path}")
            failed += 1
            continue

        try:
            chunks = await ingest_markdown_file(doc_path, module, chapter)
            total_chunks += chunks
            successful += 1
        except Exception as e:
            print(f"ERROR processing {doc_path.name}: {e}")
            failed += 1

    print("\n" + "="*60)
    print("Ingestion Summary")
    print("="*60)
    print(f"Successful: {successful} files")
    print(f"Failed: {failed} files")
    print(f"Total chunks: {total_chunks}")
    print(f"Collection: {settings.QDRANT_COLLECTION}")
    print("="*60)
    print("Ingestion complete!")


if __name__ == "__main__":
    asyncio.run(main())
