import uuid
from datetime import datetime, timedelta
from typing import Dict, Optional, List
from ..models.schemas import SessionInfo

class SessionService:
    def __init__(self):
        # In-memory session storage (in production, use Redis or database)
        self.sessions: Dict[str, SessionInfo] = {}
        self.session_timeout = timedelta(hours=24)  # Sessions expire after 24 hours
    
    def create_session(self) -> str:
        """Create a new session and return session ID"""
        session_id = str(uuid.uuid4())
        session_info = SessionInfo(
            session_id=session_id,
            created_at=datetime.utcnow(),
            last_activity=datetime.utcnow(),
            message_count=0
        )
        self.sessions[session_id] = session_info
        return session_id
    
    def get_session(self, session_id: str) -> Optional[SessionInfo]:
        """Get session information by session ID"""
        if session_id in self.sessions:
            session = self.sessions[session_id]
            # Check if session has expired
            if datetime.utcnow() - session.last_activity > self.session_timeout:
                self.delete_session(session_id)
                return None
            return session
        return None
    
    def update_session_activity(self, session_id: str) -> bool:
        """Update session last activity timestamp"""
        if session_id in self.sessions:
            self.sessions[session_id].last_activity = datetime.utcnow()
            self.sessions[session_id].message_count += 1
            return True
        return False
    
    def delete_session(self, session_id: str) -> bool:
        """Delete a session"""
        if session_id in self.sessions:
            del self.sessions[session_id]
            return True
        return False
    
    def cleanup_expired_sessions(self) -> int:
        """Remove expired sessions and return count of removed sessions"""
        current_time = datetime.utcnow()
        expired_sessions = []
        
        for session_id, session_info in self.sessions.items():
            if current_time - session_info.last_activity > self.session_timeout:
                expired_sessions.append(session_id)
        
        for session_id in expired_sessions:
            del self.sessions[session_id]
        
        return len(expired_sessions)
    
    def get_active_sessions_count(self) -> int:
        """Get count of active sessions"""
        self.cleanup_expired_sessions()  # Clean up first
        return len(self.sessions)
    
    def get_session_stats(self) -> Dict[str, int]:
        """Get session statistics"""
        self.cleanup_expired_sessions()
        
        total_messages = sum(session.message_count for session in self.sessions.values())
        
        return {
            "active_sessions": len(self.sessions),
            "total_messages": total_messages,
            "average_messages_per_session": total_messages // len(self.sessions) if self.sessions else 0
        }
    
    def validate_or_create_session(self, session_id: Optional[str]) -> str:
        """Validate existing session or create new one"""
        if session_id:
            session = self.get_session(session_id)
            if session:
                return session_id
        
        # Create new session if none exists or invalid
        return self.create_session()

# Global session service instance
session_service = SessionService()