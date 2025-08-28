from fastapi import APIRouter, HTTPException, Depends
from ..models.schemas import ChatMessage, ChatResponse, ErrorResponse
from ..services.chatbot_service import chatbot_service
from ..services.session_service import session_service

router = APIRouter(prefix="/chat", tags=["chat"])

@router.post("/message", response_model=ChatResponse)
async def send_message(message: ChatMessage):
    """Send a message to the chatbot and get a response"""
    try:
        if not message.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        response = await chatbot_service.process_message(message)
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/session", response_model=dict)
async def create_session():
    """Create a new chat session"""
    try:
        session_id = session_service.create_session()
        return {"session_id": session_id, "message": "Session created successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/session/{session_id}", response_model=dict)
async def get_session_info(session_id: str):
    """Get information about a specific session"""
    try:
        session = session_service.get_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found or expired")
        
        return {
            "session_id": session.session_id,
            "created_at": session.created_at,
            "last_activity": session.last_activity,
            "message_count": session.message_count
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/session/{session_id}", response_model=dict)
async def delete_session(session_id: str):
    """Delete a chat session"""
    try:
        success = session_service.delete_session(session_id)
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {"message": "Session deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/stats", response_model=dict)
async def get_chat_stats():
    """Get chat statistics"""
    try:
        session_stats = session_service.get_session_stats()
        knowledge_stats = chatbot_service.get_knowledge_base_stats()
        
        return {
            "sessions": session_stats,
            "knowledge_base": knowledge_stats
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))