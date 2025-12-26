"""Session and conversation memory management"""
from datetime import datetime
from typing import List, Dict, Any, Optional
from collections import deque
import uuid


class ConversationMemory:
    """In-memory conversation storage"""
    
    def __init__(self, session_id: str, max_messages: int = 100):
        self.session_id = session_id
        self.messages: deque = deque(maxlen=max_messages)
        self.created_at = datetime.now()
        self.last_activity = datetime.now()
    
    def add_message(self, role: str, content: str, metadata: Optional[Dict] = None) -> Dict:
        """Add message to conversation"""
        message = {
            "id": str(uuid.uuid4()),
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat(),
            "metadata": metadata or {}
        }
        self.messages.append(message)
        self.last_activity = datetime.now()
        return message
    
    def get_messages(self, k: Optional[int] = None) -> List[Dict]:
        """Get recent messages"""
        if k is None:
            return list(self.messages)
        return list(self.messages)[-k:]
    
    def get_full_history(self) -> List[Dict]:
        """Get full conversation history"""
        return list(self.messages)
    
    def clear(self):
        """Clear conversation"""
        self.messages.clear()
    
    def to_dict(self) -> Dict:
        """Convert to dictionary"""
        return {
            "session_id": self.session_id,
            "created_at": self.created_at.isoformat(),
            "last_activity": self.last_activity.isoformat(),
            "message_count": len(self.messages),
            "messages": list(self.messages)
        }


class SessionManager:
    """Manage user sessions and their conversation memory"""
    
    def __init__(self):
        self._sessions: Dict[str, ConversationMemory] = {}
    
    def create_session(self, session_id: Optional[str] = None) -> str:
        """Create new session"""
        if session_id is None:
            session_id = str(uuid.uuid4())
        
        self._sessions[session_id] = ConversationMemory(session_id)
        return session_id
    
    def get_session(self, session_id: str) -> Optional[ConversationMemory]:
        """Get session memory"""
        return self._sessions.get(session_id)
    
    def add_message(self, session_id: str, role: str, content: str, metadata: Optional[Dict] = None) -> Dict:
        """Add message to session"""
        session = self.get_session(session_id)
        if session is None:
            self.create_session(session_id)
            session = self.get_session(session_id)
        
        return session.add_message(role, content, metadata)
    
    def get_messages(self, session_id: str, k: Optional[int] = None) -> List[Dict]:
        """Get messages from session"""
        session = self.get_session(session_id)
        if session is None:
            return []
        return session.get_messages(k)
    
    def clear_session(self, session_id: str) -> bool:
        """Clear session"""
        if session_id in self._sessions:
            self._sessions[session_id].clear()
            return True
        return False
    
    def delete_session(self, session_id: str) -> bool:
        """Delete session"""
        if session_id in self._sessions:
            del self._sessions[session_id]
            return True
        return False
    
    def list_sessions(self) -> List[str]:
        """List all session IDs"""
        return list(self._sessions.keys())


# Global session manager instance
session_manager = SessionManager()
