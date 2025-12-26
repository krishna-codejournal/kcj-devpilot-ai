"""Pydantic schemas for request/response validation"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class QueryRequest(BaseModel):
    """QA query request"""
    session_id: str = Field(..., description="Session ID")
    query: str = Field(..., description="User query")
    context_mode: Optional[str] = Field(default="semantic", description="Context mode")


class QueryResponse(BaseModel):
    """Query response"""
    query_id: str
    session_id: str
    response: str
    sources: List[Dict[str, Any]] = []
    metadata: Dict[str, Any] = {}


class UploadRequest(BaseModel):
    """File upload request"""
    session_id: str = Field(..., description="Session ID")


class UploadResponse(BaseModel):
    """File upload response"""
    success: bool
    file_id: str
    filename: str
    rows_processed: int
    chunks_created: int
    message: str


class MessageCreate(BaseModel):
    """Create message request"""
    role: str = Field(..., description="Message role (user/assistant)")
    content: str = Field(..., description="Message content")
    metadata: Optional[Dict] = None


class Message(BaseModel):
    """Message model"""
    id: str
    role: str
    content: str
    timestamp: str
    metadata: Dict = {}


class SessionInfo(BaseModel):
    """Session information"""
    session_id: str
    created_at: datetime
    last_activity: datetime
    message_count: int


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    timestamp: str
    version: str


class ErrorResponse(BaseModel):
    """Error response"""
    error: str
    detail: str
    code: str
