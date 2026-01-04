"""
Embedding script to populate Qdrant with book content.

This script:
1. Reads all Markdown files from frontend/docs/
2. Chunks the content (600 tokens with 100-token overlap)
3. Generates embeddings using Groq API
4. Uploads vectors to Qdrant with metadata
"""
import asyncio
import os
import sys
from pathlib import Path
from typing import List, Dict, Any
import re
import hashlib

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.vector.embeddings import chunk_text, generate_embedding
from src.vector.qdrant_client import get_qdrant_client
from src.models.content import BookContentMetadata
from src.db.session import get_db
from qdrant_client.models import PointStruct
import uuid


def extract_frontmatter(content: str) -> tuple[Dict[str, Any], str]:
    """Extract YAML frontmatter from Markdown content."""
    frontmatter = {}
    body = content

    if content.startswith('---'):
        parts = content.split('---', 2)
        if len(parts) >= 3:
            # Parse frontmatter (simple key: value parsing)
            frontmatter_text = parts[1].strip()
            for line in frontmatter_text.split('\n'):
                if ':' in line:
                    key, value = line.split(':', 1)
                    frontmatter[key.strip()] = value.strip().strip('"\'')
            body = parts[2].strip()

    return frontmatter, body


def extract_metadata_from_path(file_path: Path) -> Dict[str, Any]:
    """Extract module, week, and chapter info from file path."""
    parts = file_path.parts

    metadata = {
        'module_name': 'general',
        'week_number': None,
        'chapter_title': file_path.stem.replace('-', ' ').title(),
        'source_file_path': str(file_path)
    }

    # Try to identify module
    for part in parts:
        if part.startswith('module'):
            metadata['module_name'] = part
            # Extract week number if in filename
            if 'week' in file_path.stem:
                week_match = re.search(r'week(\d+)', file_path.stem)
                if week_match:
                    metadata['week_number'] = int(week_match.group(1))
            break

    return metadata


async def embed_file(file_path: Path, qdrant_client, db_session) -> int:
    """Embed a single Markdown file and upload to Qdrant."""
    print(f"Processing: {file_path}")

    # Read file content
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Extract frontmatter and body
    frontmatter, body = extract_frontmatter(content)

    # Skip empty files
    if not body.strip():
        print(f"  [SKIPPING] Empty file: {file_path}")
        return 0

    # Extract metadata
    metadata = extract_metadata_from_path(file_path)
    chapter_title = frontmatter.get('title', metadata['chapter_title'])

    # Chunk the content
    chunks = chunk_text(body)
    print(f"  Generated {len(chunks)} chunks")

    # Generate embeddings and upload to Qdrant
    points = []
    chunk_count = 0

    for idx, chunk in enumerate(chunks):
        try:
            # Generate embedding
            embedding = await generate_embedding(chunk)

            # Create unique ID for this chunk
            point_id = str(uuid.uuid4())

            # Create Qdrant point with metadata
            point = PointStruct(
                id=point_id,
                vector=embedding,
                payload={
                    'module_name': metadata['module_name'],
                    'week_number': metadata['week_number'],
                    'chapter_title': chapter_title,
                    'source_file_path': str(file_path),
                    'chunk_index': idx,
                    'chunk_text': chunk,
                    'content_hash': hashlib.md5(chunk.encode()).hexdigest()
                }
            )
            points.append(point)
            chunk_count += 1

            # Upload in batches of 50
            if len(points) >= 50:
                qdrant_client.upsert(
                    collection_name="physical_ai_book",
                    points=points
                )
                print(f"  [OK] Uploaded batch of {len(points)} chunks")
                points = []

        except Exception as e:
            print(f"  [ERROR] Embedding chunk {idx}: {e}")
            continue

    # Upload remaining points
    if points:
        qdrant_client.upsert(
            collection_name="physical_ai_book",
            points=points
        )
        print(f"  [OK] Uploaded final batch of {len(points)} chunks")

    print(f"  [COMPLETED] {chunk_count} chunks embedded")
    return chunk_count


async def main():
    """Main function to embed all content."""
    # Get paths
    backend_dir = Path(__file__).parent.parent
    frontend_docs = backend_dir.parent / "frontend" / "docs"

    if not frontend_docs.exists():
        print(f"[ERROR] Frontend docs directory not found: {frontend_docs}")
        return

    print(f"Scanning content directory: {frontend_docs}")

    # Get all Markdown files
    md_files = list(frontend_docs.rglob("*.md"))
    print(f"Found {len(md_files)} Markdown files")

    if not md_files:
        print("[ERROR] No Markdown files found!")
        return

    # Initialize Qdrant client
    print("Connecting to Qdrant...")
    qdrant_client = get_qdrant_client()

    # Check if collection exists, create if not
    try:
        collections = qdrant_client.get_collections()
        collection_names = [col.name for col in collections.collections]

        if "physical_ai_book" not in collection_names:
            print("Creating Qdrant collection 'physical_ai_book'...")
            from qdrant_client.models import Distance, VectorParams
            qdrant_client.create_collection(
                collection_name="physical_ai_book",
                vectors_config=VectorParams(size=1024, distance=Distance.COSINE)  # Groq embeddings are 1024-dim
            )
            print("[OK] Collection created")
        else:
            print("[OK] Collection 'physical_ai_book' already exists")
    except Exception as e:
        print(f"[ERROR] Checking/creating collection: {e}")
        return

    # Process each file
    total_chunks = 0
    successful_files = 0

    for file_path in md_files:
        try:
            # Skip certain files
            if file_path.name in ['README.md', '_category_.json']:
                continue

            chunk_count = await embed_file(file_path, qdrant_client, None)
            total_chunks += chunk_count
            if chunk_count > 0:
                successful_files += 1

        except Exception as e:
            print(f"[ERROR] Processing {file_path}: {e}")
            continue

    # Summary
    print("\n" + "="*60)
    print("EMBEDDING SUMMARY")
    print("="*60)
    print(f"Successfully processed: {successful_files}/{len(md_files)} files")
    print(f"Total chunks embedded: {total_chunks}")
    print(f"Qdrant collection: physical_ai_book")
    print("="*60)

    # Note: Skipping detailed collection stats due to version mismatch issues
    print("Content ingestion complete.")


if __name__ == "__main__":
    asyncio.run(main())
