#!/usr/bin/env python3
"""Check ChromaDB database info"""

import chromadb
import os

# Connect to ChromaDB
client = chromadb.PersistentClient(path='./chroma_db')

print('='*60)
print('📊 CHROMADB DATABASE INFO')
print('='*60)

# List all collections
collections = client.list_collections()
print(f'\n📁 Collections: {len(collections)}')

for col in collections:
    collection = client.get_collection(col.name)
    count = collection.count()
    print(f'\n📦 Collection: {col.name}')
    print(f'   Documents: {count}')
    
    # Get sample data
    if count > 0:
        sample = collection.peek(5)
        print(f'   Sample IDs: {sample["ids"][:5]}')
        
        # Get all metadata sources
        all_data = collection.get(include=['metadatas'])
        sources = set()
        for meta in all_data['metadatas']:
            if meta and 'source' in meta:
                sources.add(meta['source'])
        
        print(f'   Sources ({len(sources)}):')
        for src in sorted(sources):
            print(f'      - {src}')

# DB size
db_path = './chroma_db'
total_size = 0
for dirpath, dirnames, filenames in os.walk(db_path):
    for f in filenames:
        fp = os.path.join(dirpath, f)
        total_size += os.path.getsize(fp)

print(f'\n💾 Database size: {total_size / 1024 / 1024:.2f} MB')
print('='*60)
