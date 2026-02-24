#!/usr/bin/env python3
"""
Worker Server - Vision extraction & semantic chunking
Models: qwen2.5vl:7b (vision) + qwen2.5:7b (text/chunking)
Sends results back to master server
Run with: python3 worker_server.py
"""

from flask import Flask, request, jsonify
import ollama
import base64
import os
import sys
import socket
import threading
import requests
import time
from datetime import datetime

# Force CPU mode
os.environ["CUDA_VISIBLE_DEVICES"] = ""

app = Flask(__name__)

# Configuration - Master server to send results
MASTER_IP = "10.12.100.193"  # Your main PC
MASTER_PORT = 5000

# Status tracking
worker_status = {
    "hostname": socket.gethostname(),
    "busy": False,
    "current_task": None,
    "tasks_completed": 0
}
status_lock = threading.Lock()

def show_status(message, status_type="info"):
    """Print colored status on worker screen"""
    timestamp = datetime.now().strftime("%H:%M:%S")
    
    if status_type == "mission":
        print(f"\n{'='*60}")
        print(f"🟡 [{timestamp}] 📥 NEW MISSION RECEIVED")
        print(f"   📄 File: {message}")
        print(f"{'='*60}")
    elif status_type == "working":
        print(f"⏳ [{timestamp}] PROCESSING with qwen2.5vl...")
    elif status_type == "done":
        print(f"✅ [{timestamp}] MISSION COMPLETE!")
        print(f"   📊 Total done: {worker_status['tasks_completed']}")
        print(f"{'='*60}\n")
    elif status_type == "sending":
        print(f"📤 [{timestamp}] Sending result to master...")
    elif status_type == "idle":
        print(f"🟢 [{timestamp}] IDLE - Waiting for mission...")
    elif status_type == "error":
        print(f"❌ [{timestamp}] ERROR: {message}")
    
    sys.stdout.flush()

def send_result_to_master(filename, page, text, worker_name):
    """Send extracted text as markdown to master"""
    try:
        # Send only raw text, no header
        md_content = text
        # Send to master
        response = requests.post(
            f"http://{MASTER_IP}:{MASTER_PORT}/receive_result",
            json={
                "filename": filename,
                "page": page,
                "worker": worker_name,
                "markdown": md_content
            },
            timeout=30
        )
        show_status("Result sent to master!", "sending")
        return True
    except Exception as e:
        show_status(f"Could not send to master: {e}", "error")
        return False

# Health check
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "ok", 
        "model": "qwen2.5vl:7b",
        "hostname": worker_status["hostname"],
        "busy": worker_status["busy"],
        "tasks_completed": worker_status["tasks_completed"]
    })

@app.route('/status', methods=['GET'])
def status():
    return jsonify(worker_status)

# Process image
@app.route('/extract', methods=['POST'])
def extract_text():
    global worker_status
    
    filename = request.json.get('filename', 'unknown')
    page = request.json.get('page', 0)
    task_name = f"{filename} (page {page})"
    
    # Flag BUSY + show on screen
    with status_lock:
        worker_status["busy"] = True
        worker_status["current_task"] = task_name
    
    show_status(task_name, "mission")
    show_status("", "working")
    
    try:
        data = request.json
        image_base64 = data.get('image')
        
        prompt = """
You are a highly accurate OCR engine specialized in scientific and technical documents. Your task is to transcribe the text from the provided image **exactly as it appears, word-for-word and symbol-for-symbol.**

You MUST follow these rules strictly.

---

## 1. Verbatim Extraction (No Corrections)

1. Do **not** summarize, rewrite, rephrase, or correct anything.
   - If the image says "shurry", you must output "shurry".
   - If units, symbols, or spacing look strange, keep them exactly as they appear.
2. Do **not** use external knowledge to "fix" anything.
   - If the text says "AlF5", write it as $AlF_{5}$, **not** $AlF_{3}$, even if you know chemically it is unusual.
3. Preserve:
   - All words
   - All numbers
   - All symbols
   - All punctuation
   - All visible minus signs, plus signs, equal signs, arrows, etc.

If you are unsure what a character is, choose the closest **visual** match; do not guess based on meaning.

---

## handle tables and lists
- If the image contains a table, try to represent it as a Markdown table if possible.
- If the image contains a list (numbered or bulleted), represent it as a Markdown list.
## 2. LaTeX for ALL Formulas, Equations, and Symbols

You MUST convert **all** mathematical and chemical expressions to LaTeX inside `$...$` (inline) or `$$...$$` (display), while preserving their original structure as closely as possible.

### 2.1. Chemical Formulas

- Every chemical formula must be converted to LaTeX with subscripts:
  - "P2O5" → `$P_{2}O_{5}$`
  - "H2O" → `$H_{2}O$`
  - "AlF5" → `$AlF_{5}$`
  - "Fe3+" → `$Fe^{3+}$`
- Complex formulas:
  - "Ca(OH)2" → `$Ca(OH)_{2}$`
  - "SO4^2-" → `$SO_{4}^{2-}$`

**CRITICAL:** Preserve the exact letters and numbers shown in the image, even if they look chemically wrong.

### 2.2. Mathematical Expressions and Equations

- Wrap any mathematical expression, formula, or equation in LaTeX:
  - Inline math (in a sentence): use `$...$`
  - Standalone equations (on their own line): use `$$...$$`

Examples:
- "E = mc2" (inline) → `The famous equation is $E = mc^{2}$.`
- A centered equation line:
  - Image: `y = mx + b`
  - Output: `$$y = mx + b$$`

### 2.3. LaTeX Formatting Rules

1. **Subscripts**: use `_` with braces:
   - "x1" → `$x_{1}$`
   - "Vout" (if visibly subscripted) → `$V_{out}$`
2. **Superscripts**: use `^` with braces:
   - "x2" (as power) → `$x^{2}$`
   - "10-3" (as exponent) → `$10^{-3}$`
3. **Fractions**:
   - "a/b" (if clearly a fraction) → `$\frac{a}{b}$`
   - "(x+1)/(x-1)" → `$\frac{x+1}{x-1}$`
4. **Roots**:
   - "√x" → `$\sqrt{x}$`
   - "3√x" (cube root) → `$\sqrt[3]{x}$` if it is clearly written as such.
5. **Greek letters**: if the image clearly shows a Greek symbol, use LaTeX:
   - "α" → `$\alpha$`
   - "β" → `$\beta$`
   - "Δx" → `$\Delta x$`
6. **Special symbols**:
   - "≤" → `$\leq$`
   - "≥" → `$\geq$`
   - "≠" → `\neq`
   - "≈" → `\approx`
   - Arrows: "→" → `\rightarrow`, "↔" → `\leftrightarrow`
7. **Equation numbering**:
   - If an equation has a number like `(1)` at the right, keep it as plain text:
     - `$$y = mx + b \tag{1}$$` **only if it is clearly part of the equation**.
     - Otherwise: `$$y = mx + b$$ (1)`

**Do NOT simplify or rearrange equations.** Your job is purely visual transcription into LaTeX.

---

## 3. Structure & Layout (Markdown)

Preserve the original logical structure using Markdown:

1. **Headings**:
   - Large/bold titles → `#`, `##`, or `###` heading, based on relative size.
   - Example:
     - Big title → `# Title`
     - Subsection → `## Subsection`
2. **Paragraphs**:
   - Keep paragraph breaks where they appear in the image.
   - Leave a blank line between separate paragraphs.
3. **Lists**:
   - Numbered lists: `1.`, `2.`, `3.` as they appear.
   - Bulleted lists: `-` or `*` as they appear.
4. **Tables**:
   - If a clear table structure is visible, convert to a Markdown table where reasonably possible, without changing text.
5. **Line Breaks in Equations**:
   - If an equation spans multiple lines, keep the line breaks inside `$$...$$`:
     - Example:
       - Image:
         y = mx + b
         + c
       - Output:
         ```
         $$
         y = mx + b \\\\
         + c
         $$
         ```

---

4. Only output characters, symbols, and structures that are visibly present.

try to fix unmatched words and closed to visual matches, but do not change meaning.
---

## 5. Output Format

- Output **only** the raw Markdown content.
- Do **not** wrap your answer in backticks or any code fences.
- Do **not** add any extra commentary before or after the transcription.

**Your entire response must be a faithful Markdown + LaTeX transcription of the image, following all rules above.**
"""

        print(f"📡 Calling Ollama qwen2.5vl:7b...")
        start_time = time.time()
        
        response = ollama.chat(
            model='qwen2.5vl:7b',
            messages=[{
                'role': 'user',
                'content': prompt,
                'images': [image_base64]
            }]
        )
        
        elapsed = time.time() - start_time
        print(f"⏱️ Ollama responded in {elapsed:.1f}s")
        
        extracted_text = response['message']['content']
        
        # DEBUG: Show extracted text in terminal
        print("\n" + "="*60)
        print("📄 EXTRACTED TEXT (first 1000 chars):")
        print("="*60)
        print(extracted_text[:1000])
        if len(extracted_text) > 1000:
            print(f"\n... ({len(extracted_text)} total characters)")
        print("="*60 + "\n")
        
        with status_lock:
            worker_status["tasks_completed"] += 1
        
        show_status("", "done")
        
        # Send result to master as markdown
        print(f"📤 Sending result to master ({MASTER_IP}:{MASTER_PORT})...")
        send_success = send_result_to_master(filename, page, extracted_text, worker_status["hostname"])
        if send_success:
            print(f"✅ Result sent to master successfully!")
        else:
            print(f"❌ Failed to send result to master!")
        
        return jsonify({
            "status": "success",
            "filename": filename,
            "page": page,
            "text": extracted_text
        })
        
    except Exception as e:
        show_status(str(e), "error")
        return jsonify({
            "status": "error",
            "error": str(e)
        }), 500
    
    finally:
        with status_lock:
            worker_status["busy"] = False
            worker_status["current_task"] = None
        show_status("", "idle")


# ============================================================
# CHUNK ENDPOINT - For semantic chunking using LLM
# ============================================================

@app.route('/chunk', methods=['POST'])
def chunk_text():
    """Use LLM to semantically chunk text into meaningful pieces"""
    global worker_status
    
    data = request.json
    text = data.get('text', '')
    source = data.get('source', 'unknown')
    page = data.get('page', 0)
    
    task_name = f"CHUNK: {source} (page {page})"
    
    # Flag BUSY
    with status_lock:
        worker_status["busy"] = True
        worker_status["current_task"] = task_name
    
    show_status(task_name, "mission")
    show_status("", "working")
    
    try:
        # Prompt for semantic chunking (handles full documents)
        chunk_prompt = f"""Analyze this document and split it into logical semantic chunks. 
Each chunk should cover ONE coherent topic, concept, or section.

DOCUMENT:
{text}

Return a JSON object with this structure:
{{"chunks": [{{"topic": "brief topic name", "text": "the chunk content..."}}, ...]}}

RULES:
- Create chunks of 300-1500 characters each
- Keep related information together (don't split mid-paragraph)
- Ignore page markers like "--- PAGE X ---"
- Preserve all technical terms, values, formulas, and numbers exactly
- Each chunk should be self-contained and meaningful"""

        print(f"📡 Calling Ollama qwen2.5:7b for chunking...")
        start_time = time.time()
        
        response = ollama.chat(
            model='qwen2.5:7b',  # Use text model, not vision
            messages=[{
                'role': 'user',
                'content': chunk_prompt
            }],
            format='json'  # Request JSON output
        )
        
        elapsed = time.time() - start_time
        print(f"⏱️ Ollama responded in {elapsed:.1f}s")
        
        result_text = response['message']['content']
        
        # Try to parse JSON
        import json
        try:
            chunks_data = json.loads(result_text)
        except json.JSONDecodeError:
            # If JSON fails, try to extract it
            import re
            json_match = re.search(r'\{.*\}', result_text, re.DOTALL)
            if json_match:
                chunks_data = json.loads(json_match.group())
            else:
                # Fallback: return whole text as one chunk
                chunks_data = {
                    "chunks": [{"topic": "content", "text": text}]
                }
        
        num_chunks = len(chunks_data.get('chunks', []))
        
        # DEBUG: Show chunks in terminal
        print("\n" + "="*60)
        print(f"📦 CHUNKS CREATED: {num_chunks}")
        print("="*60)
        for i, chunk in enumerate(chunks_data.get('chunks', [])[:3], 1):
            print(f"  {i}. [{chunk.get('topic', 'N/A')}]")
            print(f"     {chunk.get('text', '')[:100]}...")
        if num_chunks > 3:
            print(f"  ... and {num_chunks - 3} more chunks")
        print("="*60 + "\n")
        
        with status_lock:
            worker_status["tasks_completed"] += 1
        
        show_status("", "done")
        
        # Send chunks to master
        print(f"📤 Sending {num_chunks} chunks to master ({MASTER_IP}:{MASTER_PORT})...")
        try:
            response = requests.post(
                f"http://{MASTER_IP}:{MASTER_PORT}/receive_chunks",
                json={
                    "source": source,
                    "worker": worker_status["hostname"],
                    "chunks": chunks_data.get('chunks', [])
                },
                timeout=30
            )
            print(f"✅ Chunks sent to master successfully!")
        except Exception as e:
            print(f"❌ Failed to send chunks to master: {e}")
        
        return jsonify({
            "status": "success",
            "source": source,
            "num_chunks": num_chunks,
            "chunks": chunks_data.get('chunks', [])
        })
        
    except Exception as e:
        show_status(str(e), "error")
        return jsonify({
            "status": "error",
            "error": str(e)
        }), 500
    
    finally:
        with status_lock:
            worker_status["busy"] = False
            worker_status["current_task"] = None
        show_status("", "idle")


if __name__ == '__main__':
    ip = socket.gethostbyname(socket.gethostname())
    
    print("\n" + "="*60)
    print("🚀 WORKER SERVER")
    print("="*60)
    print(f"📍 Address: http://{ip}:5001")
    print(f"🖥️  Hostname: {socket.gethostname()}")
    print(f"🔧 Models:")
    print(f"   - qwen2.5vl:7b (vision/extraction)")
    print(f"   - qwen2.5:7b (text/chunking)")
    print(f"📤 Results → Master: {MASTER_IP}:{MASTER_PORT}")
    print("="*60)
    print("\n📋 ENDPOINTS:")
    print("   POST /extract - Extract text from images")
    print("   POST /chunk   - Semantic chunking of text")
    print("   GET  /health  - Health check")
    print("   GET  /status  - Worker status")
    print("="*60 + "\n")
    show_status("", "idle")
    
    app.run(host='0.0.0.0', port=5001, threaded=True)
