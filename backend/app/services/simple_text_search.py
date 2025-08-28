import os
import json
from typing import List, Dict, Any
from pathlib import Path
import re

class SimpleTextSearch:
    def __init__(self, persist_directory: str = "./simple_text_db"):
        self.persist_directory = Path(persist_directory)
        self.persist_directory.mkdir(exist_ok=True)
        
        self.documents = []
        self.metadata = []
        
        # Load existing data if available
        self._load_data()
    
    def _load_data(self):
        """Load existing documents"""
        docs_file = self.persist_directory / "documents.json"
        metadata_file = self.persist_directory / "metadata.json"
        
        if docs_file.exists() and metadata_file.exists():
            try:
                with open(docs_file, 'r', encoding='utf-8') as f:
                    self.documents = json.load(f)
                
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    self.metadata = json.load(f)
                    
                print(f"Loaded {len(self.documents)} documents from text database")
            except Exception as e:
                print(f"Error loading text database: {e}")
                self.documents = []
                self.metadata = []
    
    def _save_data(self):
        """Save documents to disk"""
        try:
            docs_file = self.persist_directory / "documents.json"
            metadata_file = self.persist_directory / "metadata.json"
            
            with open(docs_file, 'w', encoding='utf-8') as f:
                json.dump(self.documents, f, ensure_ascii=False, indent=2)
            
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
                
            print(f"Saved {len(self.documents)} documents to text database")
        except Exception as e:
            print(f"Error saving text database: {e}")
    
    def add_documents(self, texts: List[str], metadatas: List[Dict[str, Any]] = None):
        """Add documents to the text database"""
        if not texts:
            return
        
        if metadatas is None:
            metadatas = [{}] * len(texts)
        
        # Add to existing data
        self.documents.extend(texts)
        self.metadata.extend(metadatas)
        
        # Save to disk
        self._save_data()
    
    def similarity_search(self, query: str, k: int = 5) -> List[Dict[str, Any]]:
        """Search for similar documents using simple text matching"""
        if not self.documents:
            return []
        
        query_lower = query.lower()
        query_words = set(re.findall(r'\w+', query_lower))
        
        results = []
        for i, doc in enumerate(self.documents):
            doc_lower = doc.lower()
            doc_words = set(re.findall(r'\w+', doc_lower))
            
            # Calculate simple word overlap score
            common_words = query_words.intersection(doc_words)
            if common_words:
                score = len(common_words) / len(query_words.union(doc_words))
                
                # Boost score if query appears as substring
                if query_lower in doc_lower:
                    score += 0.3
                
                results.append({
                    "content": doc,
                    "score": score,
                    "metadata": self.metadata[i] if i < len(self.metadata) else {}
                })
        
        # Sort by score and return top k
        results.sort(key=lambda x: x['score'], reverse=True)
        return results[:k]
    
    def clear_database(self):
        """Clear all documents from the database"""
        self.documents = []
        self.metadata = []
        
        # Remove files
        for file_name in ["documents.json", "metadata.json"]:
            file_path = self.persist_directory / file_name
            if file_path.exists():
                file_path.unlink()
    
    def get_document_count(self) -> int:
        """Get the number of documents in the database"""
        return len(self.documents)