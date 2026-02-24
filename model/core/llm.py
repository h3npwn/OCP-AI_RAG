"""
LLM utilities - Ollama wrapper for text generation and embeddings
"""
import requests
from .config import OLLAMA_URL, LLM_MODEL, EMBED_MODEL


def query_llm(prompt: str, model: str = None, temperature: float = 0.7) -> str:
    """
    Send a prompt to Ollama LLM and get response.
    
    Args:
        prompt: The prompt to send
        model: Model name (defaults to LLM_MODEL from config)
        temperature: Creativity (0.0 = deterministic, 1.0 = creative)
    
    Returns:
        Generated text response
    """
    model = model or LLM_MODEL
    
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": temperature
                }
            },
            timeout=120
        )
        response.raise_for_status()
        return response.json().get("response", "").strip()
    
    except requests.exceptions.RequestException as e:
        return f"Error querying LLM: {str(e)}"


def embed_text(text: str) -> list:
    """
    Generate embedding vector for text using nomic-embed-text.
    
    Args:
        text: Text to embed
    
    Returns:
        List of floats (embedding vector, 768 dimensions for nomic)
    """
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/embeddings",
            json={
                "model": EMBED_MODEL,
                "prompt": text
            },
            timeout=60
        )
        response.raise_for_status()
        return response.json().get("embedding", [])
    
    except requests.exceptions.RequestException as e:
        print(f"Error generating embedding: {str(e)}")
        return []


def embed_batch(texts: list, show_progress: bool = True) -> list:
    """
    Generate embeddings for multiple texts.
    
    Args:
        texts: List of texts to embed
        show_progress: Whether to print progress
    
    Returns:
        List of embedding vectors
    """
    embeddings = []
    total = len(texts)
    
    for i, text in enumerate(texts):
        if show_progress and (i + 1) % 10 == 0:
            print(f"  Embedding {i + 1}/{total}...")
        
        emb = embed_text(text)
        embeddings.append(emb)
    
    if show_progress:
        print(f"  ✅ Embedded {total} texts")
    
    return embeddings
