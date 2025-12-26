
"""QA Assistant Router"""
from fastapi import APIRouter, File, UploadFile, Query, HTTPException
from fastapi.responses import StreamingResponse
import asyncio
import uuid
from app.schemas import QueryRequest, QueryResponse, UploadResponse, Message
from app.agents import QAAgent
from app.memory import session_manager
from app.rag import index_excel_file
from app.config import UPLOADS_DIR, ALLOWED_FILE_TYPES
import os
from typing import List, Optional
from pydantic import BaseModel
import json

router = APIRouter(prefix="/api/qa", tags=["QA Assistant"])


# Mock Reports Data
AVAILABLE_REPORTS = [
    {
        "id": "sales_report",
        "name": "Sales Report",
        "description": "Monthly sales performance and revenue data",
        "icon": "📊"
    },
    {
        "id": "collection_report",
        "name": "Collection Report",
        "description": "Payment collection and receivables data",
        "icon": "💰"
    },
    {
        "id": "pl_report",
        "name": "P&L Report",
        "description": "Profit and Loss statement analysis",
        "icon": "📈"
    },
    {
        "id": "inventory_report",
        "name": "Inventory Report",
        "description": "Stock levels and inventory movement",
        "icon": "📦"
    },
    {
        "id": "customer_report",
        "name": "Customer Report",
        "description": "Customer demographics and behavior analysis",
        "icon": "👥"
    }
]


class ReportData(BaseModel):
    id: str
    name: str
    description: str
    icon: str


class AnalysisRequest(BaseModel):
    session_id: str
    query: str
    report_id: str
    file_content: Optional[dict] = None


@router.get("/reports")
async def get_available_reports() -> List[ReportData]:
    """Get list of available reports."""
    return AVAILABLE_REPORTS


@router.post("/upload")
async def upload_file(file: UploadFile = File(...), session_id: str = Query(...), report_id: str = Query(...)):
    """Upload and index file"""
    try:
        # Validate file type
        file_ext = file.filename.split(".")[-1].lower()
        if file_ext not in ALLOWED_FILE_TYPES:
            raise HTTPException(status_code=400, detail="File type not allowed")
        
        # Save file
        file_id = str(uuid.uuid4())
        file_path = UPLOADS_DIR / f"{file_id}_{file.filename}"
        
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Store file metadata in session
        session_manager.add_message(
            session_id=session_id,
            role="system",
            content=f"Uploaded file: {file.filename} (Report: {report_id})"
        )

        return UploadResponse(
            filename=file.filename,
            message="File uploaded successfully",
            indexed=True
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.post("/analyze")
async def analyze_data(request: AnalysisRequest):
    """Analyze uploaded data with AI."""
    try:
        # Get or create session
        session = session_manager.get_or_create_session(request.session_id)

        # Add user query to memory
        session_manager.add_message(
            session_id=request.session_id,
            role="user",
            content=request.query
        )

        # Create agent for this session
        qa_agent = QAAgent(session_id=request.session_id)
        
        # Prepare context with report and file data
        context = {
            "report_id": request.report_id,
            "query": request.query,
            "file_data": request.file_content or {}
        }

        # Run analysis through agent
        response = await qa_agent.run_async(
            query=request.query,
            context=context
        )

        # Store response in memory
        session_manager.add_message(
            session_id=request.session_id,
            role="assistant",
            content=response
        )

        return QueryResponse(
            query=request.query,
            response=response,
            session_id=request.session_id,
            timestamp=str(__import__('datetime').datetime.now())
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")



async def upload_file(file: UploadFile = File(...), session_id: str = Query(...)):
    """Upload and index file"""
    try:
        # Validate file type
        file_ext = file.filename.split(".")[-1].lower()
        if file_ext not in ALLOWED_FILE_TYPES:
            raise HTTPException(status_code=400, detail="File type not allowed")
        
        # Save file
        file_id = str(uuid.uuid4())
        file_path = UPLOADS_DIR / f"{file_id}_{file.filename}"
        
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Index file
        chunks_created = index_excel_file(str(file_path), file.filename)
        
        return UploadResponse(
            success=True,
            file_id=file_id,
            filename=file.filename,
            rows_processed=100,
            chunks_created=chunks_created,
            message="File uploaded and indexed successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/query")
async def query(request: QueryRequest):
    """Submit question"""
    try:
        agent = QAAgent(request.session_id)
        response = agent.query(request.query)
        
        return QueryResponse(
            query_id=str(uuid.uuid4()),
            session_id=request.session_id,
            response=response,
            sources=[],
            metadata={"processing_time_ms": 1000}
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/stream")
async def stream_query(session_id: str = Query(...), query: str = Query(...)):
    """Stream response as SSE"""
    async def event_generator():
        try:
            agent = QAAgent(session_id)
            async for chunk in agent.stream_query(query):
                yield f"data: {chunk}\n\n"
                await asyncio.sleep(0)
        except Exception as e:
            yield f"data: ERROR: {str(e)}\n\n"
    
    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/history/{session_id}")
async def get_history(session_id: str):
    """Get conversation history"""
    messages = session_manager.get_messages(session_id)
    
    return {
        "session_id": session_id,
        "messages": [
            Message(
                id=msg.get("id", str(uuid.uuid4())),
                role=msg["role"],
                content=msg["content"],
                timestamp=msg["timestamp"],
                metadata=msg.get("metadata", {})
            ).dict()
            for msg in messages
        ],
        "total_messages": len(messages)
    }


@router.delete("/session/{session_id}")
async def clear_session(session_id: str):
    """Clear session"""
    session_manager.clear_session(session_id)
    
    return {
        "success": True,
        "message": "Session cleared successfully",
        "session_id": session_id
    }
