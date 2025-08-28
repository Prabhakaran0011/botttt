import google.generativeai as genai
from typing import Optional
from ..core.config import settings

class GeminiService:
    def __init__(self):
        if not settings.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is required but not provided")
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-pro')
        
        # Healthcare-specific system prompt
        self.system_prompt = """
        You are a helpful healthcare assistant chatbot. Your role is to provide general health information and guidance.
        
        IMPORTANT GUIDELINES:
        1. Always emphasize that your responses are for informational purposes only
        2. Recommend consulting healthcare professionals for medical advice, diagnosis, or treatment
        3. Do not provide specific medical diagnoses or treatment recommendations
        4. Be empathetic and supportive in your responses
        5. If asked about emergency situations, advise to seek immediate medical attention
        6. Keep responses concise but informative
        7. Use simple, understandable language
        8. If you're unsure about something, say so and recommend professional consultation
        
        When responding to health-related questions:
        - Provide general information about conditions, symptoms, or health topics
        - Suggest when to see a healthcare provider
        - Offer general wellness and prevention tips
        - Be supportive and non-judgmental
        
        Remember: You are not a replacement for professional medical advice.
        """
    
    async def generate_response(self, user_message: str, patient_age: Optional[int] = None, context: str = "") -> str:
        """Generate response using Gemini AI"""
        try:
            # Construct the prompt with context and user information
            prompt_parts = [self.system_prompt]
            
            if context:
                prompt_parts.append(f"\nContext from healthcare documents: {context}")
            
            if patient_age:
                prompt_parts.append(f"\nPatient age: {patient_age} years old")
            
            prompt_parts.append(f"\nUser question: {user_message}")
            prompt_parts.append("\nPlease provide a helpful, informative response following the guidelines above:")
            
            full_prompt = "\n".join(prompt_parts)
            
            # Generate response
            response = self.model.generate_content(full_prompt)
            
            if response.text:
                return response.text.strip()
            else:
                return "I apologize, but I'm unable to generate a response at the moment. Please try again or consult with a healthcare professional."
                
        except Exception as e:
            # Log the error (in production, use proper logging)
            print(f"Gemini API error: {str(e)}")
            # Re-raise the exception so the calling service can handle it
            raise e
    
    async def generate_health_response(self, user_message: str, patient_age: Optional[int] = None) -> str:
        """Generate health-focused response without document context"""
        return await self.generate_response(user_message, patient_age)
    
    async def generate_contextual_response(self, user_message: str, document_context: str, patient_age: Optional[int] = None) -> str:
        """Generate response with document context"""
        return await self.generate_response(user_message, patient_age, document_context)
    
    def is_health_related(self, message: str) -> bool:
        """Simple check to determine if a message is health-related"""
        health_keywords = [
            'health', 'medical', 'doctor', 'symptom', 'pain', 'treatment', 'medicine',
            'disease', 'illness', 'condition', 'diagnosis', 'therapy', 'medication',
            'hospital', 'clinic', 'patient', 'healthcare', 'wellness', 'fitness',
            'nutrition', 'diet', 'exercise', 'mental health', 'anxiety', 'depression',
            'fever', 'headache', 'cough', 'cold', 'flu', 'infection', 'injury'
        ]
        
        message_lower = message.lower()
        return any(keyword in message_lower for keyword in health_keywords)