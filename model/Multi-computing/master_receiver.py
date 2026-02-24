#!/usr/bin/env python3
"""
Master Receiver Server - Central hub for distributed processing
Receives from workers:
  - Extracted text → saves as .md files
  - Semantic chunks → saves as JSON + readable .md files
Run with: python3 master_receiver.py
"""

from flask import Flask, request, jsonify
import os
import json
from datetime import datetime
from pathlib import Path

app = Flask(__name__)

# Output folders
OUTPUT_DIR = "extracted_docs"
CHUNKS_JSON_DIR = "chunked_docs/json"
CHUNKS_READABLE_DIR = "chunked_docs/readable"

os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(CHUNKS_JSON_DIR, exist_ok=True)
os.makedirs(CHUNKS_READABLE_DIR, exist_ok=True)

# Track chunks per source (to accumulate from multiple pages)
chunks_store = {}  # {source: {page: [chunks]}}


@app.route('/receive_result', methods=['POST'])
def receive_result():
    """Receive extracted text from worker and save as .md"""
    try:
        data = request.json
        filename = data.get('filename', 'unknown')
        page = data.get('page', 0)
        worker = data.get('worker', 'unknown')
        markdown = data.get('markdown', '')
        
        # Create subfolder for this PDF
        safe_name = filename.replace('/', '_').replace('.pdf', '').replace('.pptx', '')
        pdf_folder = os.path.join(OUTPUT_DIR, safe_name)
        os.makedirs(pdf_folder, exist_ok=True)
        
        # Save as page_XXX.md inside the folder
        md_filename = f"page_{page:03d}.md"
        md_path = os.path.join(pdf_folder, md_filename)
        
        # Save markdown file
        with open(md_path, 'w', encoding='utf-8') as f:
            f.write(markdown)
        
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"📥 [{timestamp}] Received from {worker}: {safe_name}/{md_filename}")
        
        return jsonify({"status": "saved", "file": md_path})
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return jsonify({"status": "error", "error": str(e)}), 500


# ============================================================
# CHUNK RECEIVER - For semantic chunks
# ============================================================

@app.route('/receive_chunks', methods=['POST'])
def receive_chunks():
    """Receive chunks from worker and save as JSON + readable .md"""
    try:
        data = request.json
        source = data.get('source', 'unknown')
        page = data.get('page', 0)  # 0 means full document (all pages combined)
        worker = data.get('worker', 'unknown')
        chunks = data.get('chunks', [])
        
        safe_name = source.replace('/', '_').replace('.pdf', '').replace('.pptx', '')
        
        # For full document mode (page=0), just save all chunks directly
        # No need to accumulate by page
        
        # Save JSON file
        json_path = os.path.join(CHUNKS_JSON_DIR, f"{safe_name}.json")
        
        all_chunks = []
        for i, chunk in enumerate(chunks):
            all_chunks.append({
                "chunk_id": i + 1,
                "topic": chunk.get('topic', ''),
                "text": chunk.get('text', '')
            })
        
        json_data = {
            "source": safe_name,
            "total_chunks": len(all_chunks),
            "chunks": all_chunks
        }
        
        with open(json_path, 'w', encoding='utf-8') as f:
            json.dump(json_data, f, ensure_ascii=False, indent=2)
        
        # Save readable .md files
        readable_folder = os.path.join(CHUNKS_READABLE_DIR, safe_name)
        os.makedirs(readable_folder, exist_ok=True)
        
        # Clear old chunks if any
        for old_file in Path(readable_folder).glob("chunk_*.md"):
            old_file.unlink()
        
        # Save each chunk as separate .md file
        for i, chunk in enumerate(chunks):
            chunk_num = i + 1
            topic_slug = chunk.get('topic', 'chunk')[:30].replace(' ', '_').replace('/', '_')
            md_filename = f"chunk_{chunk_num:03d}_{topic_slug}.md"
            md_path = os.path.join(readable_folder, md_filename)
            
            md_content = f"""---
source: {safe_name}
topic: {chunk.get('topic', '')}
chunk_id: {chunk_num}
---

{chunk.get('text', '')}
"""
            with open(md_path, 'w', encoding='utf-8') as f:
                f.write(md_content)
        
        timestamp = datetime.now().strftime("%H:%M:%S")
        print(f"📦 [{timestamp}] Chunks from {worker}: {safe_name} page {page} ({len(chunks)} chunks)")
        print(f"   → JSON: {json_path}")
        print(f"   → Readable: {readable_folder}/")
        
        return jsonify({
            "status": "saved",
            "source": safe_name,
            "page": page,
            "chunks_received": len(chunks),
            "total_chunks": len(all_chunks)
        })
        
    except Exception as e:
        print(f"❌ Error receiving chunks: {e}")
        return jsonify({"status": "error", "error": str(e)}), 500


@app.route('/chunks_status', methods=['GET'])
def chunks_status():
    """Get status of all chunked documents"""
    status = {}
    for source, pages in chunks_store.items():
        total_chunks = sum(len(c) for c in pages.values())
        status[source] = {
            "pages_processed": len(pages),
            "total_chunks": total_chunks
        }
    return jsonify(status)

@app.route('/list_results', methods=['GET'])
def list_results():
    """List all saved markdown files"""
    files = os.listdir(OUTPUT_DIR)
    return jsonify({"count": len(files), "files": files})

if __name__ == '__main__':
    print("\n" + "="*60)
    print("📥 MASTER RECEIVER SERVER")
    print("="*60)
    print(f"📁 Extracted docs: {os.path.abspath(OUTPUT_DIR)}/")
    print(f"📁 Chunks JSON:    {os.path.abspath(CHUNKS_JSON_DIR)}/")
    print(f"📁 Chunks readable:{os.path.abspath(CHUNKS_READABLE_DIR)}/")
    print(f"📍 Listening on: http://0.0.0.0:5000")
    print("="*60)
    print("\nEndpoints:")
    print("  POST /receive_result  - Receive extracted text from workers")
    print("  POST /receive_chunks  - Receive semantic chunks from workers")
    print("  GET  /list_results    - List all extracted documents")
    print("  GET  /chunks_status   - Status of chunked documents")
    print("="*60)
    print("\nWaiting for results from workers...\n")
    
    app.run(host='0.0.0.0', port=5000, threaded=True)
