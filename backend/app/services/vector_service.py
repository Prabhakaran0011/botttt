import os
from typing import List, Dict, Any
from .simple_text_search import SimpleTextSearch
from ..core.config import settings
from ..models.schemas import VectorSearchResult

class VectorService:
    def __init__(self):
        self.persist_directory = getattr(settings, 'CHROMA_PERSIST_DIRECTORY', './simple_text_db')
        
        # Initialize simple text search
        self.text_search = SimpleTextSearch(
            persist_directory=self.persist_directory
        )
        
        print(f"VectorService initialized with directory: {self.persist_directory}")
        print(f"Document count: {self.text_search.get_document_count()}")
    
    def add_documents(self, texts: List[str], file_id: str, filename: str) -> int:
        """Add document chunks to vector database"""
        try:
            # Create metadata for each chunk
            metadatas = [
                {
                    "file_id": file_id,
                    "filename": filename,
                    "chunk_index": i,
                    "source": f"{filename} (chunk {i+1})"
                }
                for i in range(len(texts))
            ]
            
            # Add to text search
            self.text_search.add_documents(texts, metadatas)
            
            return len(texts)
        except Exception as e:
            raise Exception(f"Failed to add documents to vector database: {str(e)}")
    
    def search_documents(self, query: str, n_results: int = 5, min_score: float = 0.3) -> List[VectorSearchResult]:
        """Search for relevant documents based on query"""
        try:
            print(f"VectorService search: query='{query}', min_score={min_score}")
            print(f"Document count in search: {self.text_search.get_document_count()}")
            
            # Search using simple text search
            results = self.text_search.similarity_search(query, k=n_results)
            
            print(f"Raw search results: {len(results)}")
            for i, result in enumerate(results):
                print(f"  Result {i+1}: score={result['score']}")
            
            # Process results
            search_results = []
            for result in results:
                if result['score'] >= min_score:
                    search_results.append(VectorSearchResult(
                        content=result['content'],
                        source=result['metadata'].get('source', 'Unknown'),
                        score=result['score'],
                        metadata=result['metadata']
                    ))
            
            print(f"Filtered results (>= {min_score}): {len(search_results)}")
            return search_results
        except Exception as e:
            raise Exception(f"Failed to search documents: {str(e)}")
    
    def delete_documents_by_file_id(self, file_id: str) -> bool:
        """Delete all documents associated with a file ID"""
        try:
            # For now, this is not implemented in simple vector search
            # Would need to rebuild the database without the specified file_id documents
            return False
        except Exception as e:
            raise Exception(f"Failed to delete documents: {str(e)}")
    
    def get_collection_stats(self) -> Dict[str, Any]:
        """Get statistics about the vector database collection"""
        try:
            count = self.text_search.get_document_count()
            return {
                "total_documents": count,
                "collection_name": "simple_text_search",
                "embedding_model": "text_matching"
            }
        except Exception as e:
            return {"error": str(e)}
    
    def clear_collection(self) -> bool:
        """Clear all documents from the collection"""
        try:
            self.text_search.clear_database()
            return True
        except Exception as e:
            raise Exception(f"Failed to clear collection: {str(e)}")