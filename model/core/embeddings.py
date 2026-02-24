"""
Embeddings & ChromaDB - Load chunks, create collection, search
"""
import os
import json
import chromadb
from chromadb.config import Settings
from .config import CHUNKS_DIR, CHROMA_DIR, COLLECTION_NAME, TOP_K
from .llm import embed_text, embed_batch


def load_chunks() -> list:
    """
    Load all chunks from JSON files in chunked_docs/json/
    
    Returns:
        List of dicts: [{id, text, source, topic, chunk_id}, ...]
    """
    all_chunks = []
    
    if not os.path.exists(CHUNKS_DIR):
        print(f"❌ Chunks directory not found: {CHUNKS_DIR}")
        return []
    
    json_files = [f for f in os.listdir(CHUNKS_DIR) if f.endswith('.json')]
    print(f"📂 Found {len(json_files)} JSON files in {CHUNKS_DIR}")
    
    for filename in json_files:
        filepath = os.path.join(CHUNKS_DIR, filename)
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            source = data.get("source", filename.replace(".json", ""))
            chunks = data.get("chunks", [])
            
            for chunk in chunks:
                all_chunks.append({
                    "id": f"{source}_{chunk.get('chunk_id', 0)}",
                    "text": chunk.get("text", ""),
                    "source": source,
                    "topic": chunk.get("topic", ""),
                    "chunk_id": chunk.get("chunk_id", 0)
                })
            
            print(f"  ✅ {source}: {len(chunks)} chunks")
        
        except Exception as e:
            print(f"  ❌ Error loading {filename}: {e}")
    
    print(f"\n📊 Total chunks loaded: {len(all_chunks)}")
    return all_chunks


def get_chroma_client():
    """Get or create ChromaDB client with persistent storage."""
    os.makedirs(CHROMA_DIR, exist_ok=True)
    return chromadb.PersistentClient(path=CHROMA_DIR)


def create_collection(chunks: list, force_recreate: bool = False) -> chromadb.Collection:
    """
    Create ChromaDB collection with embeddings.
    
    Args:
        chunks: List of chunk dicts from load_chunks()
        force_recreate: If True, delete existing collection first
    
    Returns:
        ChromaDB Collection object
    """
    client = get_chroma_client()
    
    # Check if collection exists
    existing = [c.name for c in client.list_collections()]
    
    if COLLECTION_NAME in existing:
        if force_recreate:
            print(f"🗑️  Deleting existing collection: {COLLECTION_NAME}")
            client.delete_collection(COLLECTION_NAME)
        else:
            print(f"✅ Collection '{COLLECTION_NAME}' already exists. Use force_recreate=True to rebuild.")
            return client.get_collection(COLLECTION_NAME)
    
    # Create new collection
    print(f"\n🔨 Creating collection: {COLLECTION_NAME}")
    collection = client.create_collection(
        name=COLLECTION_NAME,
        metadata={"description": "TSP Industrial Knowledge Base"}
    )
    
    # Prepare data
    ids = [c["id"] for c in chunks]
    texts = [c["text"] for c in chunks]
    metadatas = [{"source": c["source"], "topic": c["topic"], "chunk_id": c["chunk_id"]} for c in chunks]
    
    # Generate embeddings
    print(f"\n🧠 Generating embeddings for {len(texts)} chunks...")
    embeddings = embed_batch(texts, show_progress=True)
    
    # Filter out failed embeddings
    valid_data = [(i, t, m, e) for i, t, m, e in zip(ids, texts, metadatas, embeddings) if e]
    if len(valid_data) < len(chunks):
        print(f"⚠️  {len(chunks) - len(valid_data)} chunks failed to embed")
    
    ids, texts, metadatas, embeddings = zip(*valid_data) if valid_data else ([], [], [], [])
    
    # Add to collection
    if ids:
        collection.add(
            ids=list(ids),
            documents=list(texts),
            metadatas=list(metadatas),
            embeddings=list(embeddings)
        )
        print(f"\n✅ Added {len(ids)} chunks to collection")
    
    return collection


def get_collection() -> chromadb.Collection:
    """Get existing collection."""
    client = get_chroma_client()
    return client.get_collection(COLLECTION_NAME)


def search_chunks(query: str, top_k: int = None, source_filter: str = None) -> list:
    """
    Search for relevant chunks using semantic similarity.
    
    Args:
        query: Search query
        top_k: Number of results (default from config)
        source_filter: Optional filter by source document
    
    Returns:
        List of dicts: [{text, source, topic, score}, ...]
    """
    top_k = top_k or TOP_K
    
    try:
        collection = get_collection()
    except Exception as e:
        print(f"❌ Collection not found. Run create_collection() first. Error: {e}")
        return []
    
    # Generate query embedding
    query_embedding = embed_text(query)
    if not query_embedding:
        return []
    
    # Build where filter
    where_filter = None
    if source_filter:
        where_filter = {"source": source_filter}
    
    # Search
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where_filter,
        include=["documents", "metadatas", "distances"]
    )
    
    # Format results
    formatted = []
    if results and results["documents"]:
        for i, doc in enumerate(results["documents"][0]):
            formatted.append({
                "text": doc,
                "source": results["metadatas"][0][i].get("source", ""),
                "topic": results["metadatas"][0][i].get("topic", ""),
                "score": 1 - results["distances"][0][i]  # Convert distance to similarity
            })
    
    return formatted
