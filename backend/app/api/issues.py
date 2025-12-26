from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.agents import IssueAgent
from app.memory import SessionManager
from app.schemas import QueryRequest, QueryResponse, Message
from typing import List
import uuid

router = APIRouter(prefix="/api/issues", tags=["issues"])
session_manager = SessionManager()


class IssueAnalysis(BaseModel):
    issue_id: str
    severity: str  # "low", "medium", "high"
    category: str
    description: str
    recommendations: List[str]
    affected_data: dict


@router.post("/detect", response_model=QueryResponse)
async def detect_issues(request: QueryRequest) -> QueryResponse:
    """Detect data quality and structural issues in dataset."""
    try:
        # Get or create session
        session_id = request.session_id or str(uuid.uuid4())
        session = session_manager.get_or_create_session(session_id)

        # Add user query to memory
        session_manager.add_message(
            session_id=session_id,
            role="user",
            content=request.query
        )

        # Create agent for this session
        issue_agent = IssueAgent(session_id=session_id)
        
        # Run issue detection agent
        response = await issue_agent.run_async(
            query=request.query,
            context=request.context
        )

        # Store response in memory
        session_manager.add_message(
            session_id=session_id,
            role="assistant",
            content=response
        )

        return QueryResponse(
            query=request.query,
            response=response,
            session_id=session_id,
            timestamp=""
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error detecting issues: {str(e)}"
        )


@router.post("/analyze")
async def analyze_issue(
    session_id: str,
    issue_description: str
) -> IssueAnalysis:
    """Deep analysis of a specific issue."""
    try:
        agent = IssueAgent()
        analysis = await agent.run_async(
            query=f"Analyze this issue: {issue_description}",
            context={}
        )

        return IssueAnalysis(
            issue_id=f"issue_{session_id}",
            severity="medium",
            category="data_quality",
            description=issue_description,
            recommendations=[
                "Review the affected records",
                "Validate data types",
                "Check for missing values"
            ],
            affected_data={}
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing issue: {str(e)}"
        )


@router.get("/history/{session_id}")
async def get_issue_history(session_id: str) -> List[Message]:
    """Get issue analysis history for a session."""
    try:
        messages = session_manager.get_messages(session_id)
        return messages
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error retrieving history: {str(e)}"
        )


@router.delete("/clear/{session_id}")
async def clear_issue_session(session_id: str):
    """Clear issue analysis session."""
    try:
        session_manager.delete_session(session_id)
        return {"status": "success", "message": f"Session {session_id} cleared"}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error clearing session: {str(e)}"
        )
