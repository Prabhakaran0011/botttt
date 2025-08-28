import os
import json
import numpy as np
from typing import List, Dict, Any, Tuple
from sentence_transformers import SentenceTransformer
import pickle
from pathlib import Path

class SimpleVectorSearch:
    def __init__(self, persist_directory: str = "./simple_vector_db", model_name: str = "all-MiniLM-L6-v2"):
        self.persist_directory = Path(persist_directory)
        self.persist_directory.mkdir(exist_ok=True)
        
        self.model_name = model_name
        self.model = None
        self.documents = []
        self.embeddings = None
        self.metadata = []
        
        # Load existing data if available
        self._load_data()
    
    def _get_model(self):
        """Lazy load the sentence transformer model"""
        if self.model is None:
            self.model = SentenceTransformer(self.model_name)
        return self.model
    
    def _load_data(self):
        """Load existing documents and embeddings"""
        docs_file = self.persist_directory / "documents.json"
        embeddings_file = self.persist_directory / "embeddings.pkl"
        metadata_file = self.persist_directory / "metadata.json"
        
        if docs_file.exists() and embeddings_file.exists() and metadata_file.exists():
            try:
                with open(docs_file, 'r', encoding='utf-8') as f:
                    self.documents = json.load(f)
                
                with open(embeddings_file, 'rb') as f:
                    self.embeddings = pickle.load(f)
                
                with open(metadata_file, 'r', encoding='utf-8') as f:
                    self.metadata = json.load(f)
                    
                print(f"Loaded {len(self.documents)} documents from vector database")
            except Exception as e:
                print(f"Error loading vector database: {e}")
                self.documents = []
                self.embeddings = None
                self.metadata = []
    
    def _save_data(self):
        """Save documents and embeddings to disk"""
        try:
            docs_file = self.persist_directory / "documents.json"
            embeddings_file = self.persist_directory / "embeddings.pkl"
            metadata_file = self.persist_directory / "metadata.json"
            
            with open(docs_file, 'w', encoding='utf-8') as f:
                json.dump(self.documents, f, ensure_ascii=False, indent=2)
            
            with open(embeddings_file, 'wb') as f:
                pickle.dump(self.embeddings, f)
            
            with open(metadata_file, 'w', encoding='utf-8') as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
                
            print(f"Saved {len(self.documents)} documents to vector database")
        except Exception as e:
            print(f"Error saving vector database: {e}")
    
    def add_documents(self, texts: List[str], metadatas: List[Dict[str, Any]] = None):
        """Add documents to the vector database"""
        if not texts:
            return
        
        if metadatas is None:
            metadatas = [{}] * len(texts)
        
        # Get embeddings for new documents
        model = self._get_model()
        new_embeddings = model.encode(texts)
        
        # Add to existing data
        self.documents.extend(texts)
        self.metadata.extend(metadatas)
        
        if self.embeddings is None:
            self.embeddings = new_embeddings
        else:
            self.embeddings = np.vstack([self.embeddings, new_embeddings])
        
        # Save to disk
        self._save_data()
    
    def similarity_search(self, query: str, k: int = 5) -> List[Dict[str, Any]]:
        """Search for similar documents"""
        if not self.documents or self.embeddings is None:
            return []
        
        # Get query embedding
        model = self._get_model()
        query_embedding = model.encode([query])
        
        # Calculate cosine similarity
        similarities = np.dot(self.embeddings, query_embedding.T).flatten()
        norms = np.linalg.norm(self.embeddings, axis=1) * np.linalg.norm(query_embedding)
        similarities = similarities / norms
        
        # Get top k results
        top_indices = np.argsort(similarities)[::-1][:k]
        
        results = []
        for idx in top_indices:
            if similarities[idx] > 0.1:  # Minimum similarity threshold
                results.append({
                    "content": self.documents[idx],
                    "score": float(similarities[idx]),
                    "metadata": self.metadata[idx] if idx < len(self.metadata) else {}
                })
        
        return results
    
    def clear_database(self):
        """Clear all documents from the database"""
        self.documents = []
        self.embeddings = None
        self.metadata = []
        
        # Remove files
        for file_name in ["documents.json", "embeddings.pkl", "metadata.json"]:
            file_path = self.persist_directory / file_name
            if file_path.exists():
                file_path.unlink()
    
    def get_document_count(self) -> int:
        """Get the number of documents in the database"""
        return len(self.documents)