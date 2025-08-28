from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime

class ChatMessage(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000, description="User's chat message")
    patient_age: Optional[int] = Field(None, ge=0, le=150, description="Patient's age")
    session_id: Optional[str] = Field(None, description="Session identifier")

class ChatResponse(BaseModel):
    response: str = Field(..., description="Chatbot's response")
    sources: List[str] = Field(default=[], description="Sources from PDF documents")
    is_fallback: bool = Field(default=False, description="Whether response is from Gemini AI fallback")
    disclaimer: str = Field(default="This is for informational purposes only. Please consult a healthcare professional for medical advice.", description="Medical disclaimer")
    session_id: str = Field(..., description="Session identifier")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class PDFUploadResponse(BaseModel):
    filename: str = Field(..., description="Name of uploaded file")
    file_id: str = Field(..., description="Unique identifier for the file")
    pages_processed: int = Field(..., description="Number of pages processed")
    chunks_created: int = Field(..., description="Number of text chunks created")
    message: str = Field(..., description="Success message")

class SessionInfo(BaseModel):
    session_id: str = Field(..., description="Session identifier")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_activity: datetime = Field(default_factory=datetime.utcnow)
    message_count: int = Field(default=0, description="Number of messages in session")

class ErrorResponse(BaseModel):
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed error information")
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class HealthCheck(BaseModel):
    status: str = Field(default="healthy")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    version: str = Field(default="1.0.0")

class VectorSearchResult(BaseModel):
    content: str = Field(..., description="Retrieved content")
    source: str = Field(..., description="Source document")
    score: float = Field(..., description="Similarity score")
    metadata: Dict[str, Any] = Field(default={}, description="Additional metadata")

# Validation is handled by the Field constraints in ChatMessage class