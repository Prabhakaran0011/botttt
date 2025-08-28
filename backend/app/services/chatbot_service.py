from typing import List, Optional
from ..models.schemas import ChatMessage, ChatResponse, VectorSearchResult
from .vector_service import VectorService
from .gemini_service import GeminiService
from .session_service import session_service

class ChatbotService:
    def __init__(self):
        self.vector_service = VectorService()
        self.gemini_service = GeminiService()
        self.min_relevance_score = 0.01  # Minimum score for considering documents relevant
        self.max_context_length = 2000  # Maximum characters for context
    
    async def process_message(self, message: ChatMessage) -> ChatResponse:
        """Process user message and generate response"""
        try:
            # Validate or create session
            session_id = session_service.validate_or_create_session(message.session_id)
            
            # Update session activity
            session_service.update_session_activity(session_id)
            
            # Search for relevant documents
            search_results = self.vector_service.search_documents(
                query=message.message,
                n_results=5,
                min_score=self.min_relevance_score
            )
            
            print(f"Search query: {message.message}")
            print(f"Search results count: {len(search_results)}")
            for i, result in enumerate(search_results):
                print(f"Result {i+1}: score={result.score}, source={result.source}")
            
            # Determine response strategy
            if search_results:
                # Use document-based response
                response = await self._generate_document_based_response(
                    message, search_results
                )
                sources = [result.source for result in search_results]
                is_fallback = False
            else:
                # Use Gemini AI fallback
                response = await self._generate_fallback_response(message)
                sources = []
                is_fallback = True
            
            return ChatResponse(
                response=response,
                sources=sources,
                is_fallback=is_fallback,
                session_id=session_id,
                disclaimer=self._get_medical_disclaimer()
            )
            
        except Exception as e:
            # Return error response
            print(f"ChatbotService exception: {e}")
            import traceback
            traceback.print_exc()
            return ChatResponse(
                response=f"I apologize, but I encountered an error while processing your request. Please try again or consult with a healthcare professional.",
                sources=[],
                is_fallback=True,
                session_id=session_service.create_session(),
                disclaimer=self._get_medical_disclaimer()
            )
    
    async def _generate_document_based_response(
        self, 
        message: ChatMessage, 
        search_results: List[VectorSearchResult]
    ) -> str:
        """Generate response based on document search results"""
        # Combine relevant document content as context
        context_parts = []
        total_length = 0
        
        for result in search_results:
            if total_length + len(result.content) <= self.max_context_length:
                context_parts.append(f"From {result.source}: {result.content}")
                total_length += len(result.content)
            else:
                break
        
        context = "\n\n".join(context_parts)
        
        # Try to generate response with document context using Gemini
        try:
            response = await self.gemini_service.generate_contextual_response(
                user_message=message.message,
                document_context=context,
                patient_age=message.patient_age
            )
            return response
        except Exception as e:
            print(f"Gemini API failed, using document-based fallback: {e}")
            # Fallback: provide relevant document content directly
            return self._create_simple_document_response(message.message, context)
    
    def _create_simple_document_response(self, user_message: str, context: str) -> str:
        """Create a simple response based on document content"""
        # Extract key information from the context
        lines = context.split('\n')
        relevant_lines = []
        
        # Look for lines that might be relevant to the user's question
        query_words = set(word.lower() for word in user_message.split() if len(word) > 2)
        
        # Add common medical synonyms
        medical_synonyms = {
            'fever': ['temperature', 'pyrexia', 'hyperthermia'],
            'headache': ['head pain', 'cephalgia', 'migraine'],
            'nausea': ['vomiting', 'sick', 'queasy'],
            'fatigue': ['tired', 'exhausted', 'weakness'],
            'treatment': ['treat', 'therapy', 'care', 'manage'],
            'symptoms': ['symptom', 'signs', 'indication']
        }
        
        # Expand query words with synonyms
        expanded_words = set(query_words)
        for word in query_words:
            if word in medical_synonyms:
                expanded_words.update(medical_synonyms[word])
        
        for line in lines:
            line = line.strip()
            if line and any(word in line.lower() for word in expanded_words):
                relevant_lines.append(line)
        
        if relevant_lines:
            response = "Based on the available healthcare information:\n\n"
            response += "\n".join(relevant_lines[:5])  # Show up to 5 relevant lines
            response += "\n\nPlease consult with a healthcare professional for personalized medical advice."
        else:
            # If no specific match, provide general context
            response = "Based on the available healthcare information:\n\n"
            response += context[:500] + "..." if len(context) > 500 else context
            response += "\n\nPlease consult with a healthcare professional for personalized medical advice."
        
        return response
    
    async def _generate_fallback_response(self, message: ChatMessage) -> str:
        """Generate fallback response using Gemini AI without document context"""
        response = await self.gemini_service.generate_health_response(
            user_message=message.message,
            patient_age=message.patient_age
        )
        
        return response
    
    def _get_medical_disclaimer(self) -> str:
        """Get medical disclaimer text"""
        return (
            "⚠️ MEDICAL DISCLAIMER: This information is for educational purposes only "
            "and should not be considered as medical advice. Always consult with a "
            "qualified healthcare professional for medical concerns, diagnosis, or treatment."
        )
    
    def get_knowledge_base_stats(self) -> dict:
        """Get statistics about the knowledge base"""
        return self.vector_service.get_collection_stats()
    
    async def add_document_to_knowledge_base(self, texts: List[str], file_id: str, filename: str) -> int:
        """Add document chunks to the knowledge base"""
        return self.vector_service.add_documents(texts, file_id, filename)
    
    def remove_document_from_knowledge_base(self, file_id: str) -> bool:
        """Remove document from knowledge base"""
        return self.vector_service.delete_documents_by_file_id(file_id)

# Global chatbot service instance
chatbot_service = ChatbotService()