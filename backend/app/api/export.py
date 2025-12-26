
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.agents import ExportAgent
from app.memory import SessionManager
from app.schemas import QueryRequest, QueryResponse
from typing import Dict, List, Any, Optional
import json
from datetime import datetime
import uuid
import io
import csv

router = APIRouter(prefix="/api/export", tags=["export"])
session_manager = SessionManager()


class ExportRequest(BaseModel):
    session_id: str
    format: str  # "json", "csv", "excel", "pdf"
    filters: Dict[str, Any] = {}
    include_metadata: bool = True


class ExportResponse(BaseModel):
    export_id: str
    status: str  # "processing", "completed", "failed"
    format: str
    file_path: str
    file_size: int
    created_at: str


class GenerateExportRequest(BaseModel):
    session_id: str
    format: str = "csv"
    query: str


# Mock data generators
def get_mock_users():
    return [
        {"id": 1, "name": "John Doe", "email": "john@example.com", "age": 28, "created_at": "2024-01-15"},
        {"id": 2, "name": "Jane Smith", "email": "jane@example.com", "age": 32, "created_at": "2024-02-20"},
        {"id": 3, "name": "Bob Johnson", "email": "bob@example.com", "age": 45, "created_at": "2024-03-10"},
        {"id": 4, "name": "Alice Williams", "email": "alice@example.com", "age": 29, "created_at": "2024-04-05"},
        {"id": 5, "name": "Charlie Brown", "email": "charlie@example.com", "age": 35, "created_at": "2024-05-12"},
    ]


def get_mock_orders():
    return [
        {"order_id": 101, "user_id": 1, "amount": 250.50, "status": "completed", "date": "2024-06-01"},
        {"order_id": 102, "user_id": 2, "amount": 500.00, "status": "pending", "date": "2024-06-02"},
        {"order_id": 103, "user_id": 1, "amount": 150.75, "status": "completed", "date": "2024-06-03"},
        {"order_id": 104, "user_id": 3, "amount": 1200.00, "status": "completed", "date": "2024-06-04"},
        {"order_id": 105, "user_id": 4, "amount": 350.25, "status": "cancelled", "date": "2024-06-05"},
    ]


def get_mock_products():
    return [
        {"product_id": 1, "name": "Laptop", "category": "Electronics", "price": 999.99, "stock": 15},
        {"product_id": 2, "name": "Mouse", "category": "Accessories", "price": 29.99, "stock": 50},
        {"product_id": 3, "name": "Keyboard", "category": "Accessories", "price": 79.99, "stock": 30},
        {"product_id": 4, "name": "Monitor", "category": "Electronics", "price": 299.99, "stock": 10},
        {"product_id": 5, "name": "USB Cable", "category": "Accessories", "price": 9.99, "stock": 100},
    ]


def parse_query_and_get_data(query: str) -> List[Dict[str, Any]]:
    """Parse SQL query and return appropriate mock data."""
    query_lower = query.lower()
    
    if "order" in query_lower:
        return get_mock_orders()
    elif "product" in query_lower:
        return get_mock_products()
    elif "user" in query_lower:
        return get_mock_users()
    else:
        # Default to users if not specified
        return get_mock_users()


def convert_to_csv(data: List[Dict[str, Any]]) -> str:
    """Convert list of dicts to CSV string."""
    if not data:
        return ""
    
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=data[0].keys())
    writer.writeheader()
    writer.writerows(data)
    return output.getvalue()


@router.post("/prepare", response_model=ExportResponse)
async def prepare_export(request: ExportRequest) -> ExportResponse:
    """Prepare data for export with specified format."""
    try:
        export_id = f"export_{datetime.now().timestamp()}"

        # Get session data
        messages = session_manager.get_messages(request.session_id)

        # Create agent for this session
        export_agent = ExportAgent(session_id=request.session_id)
        
        # Run export preparation through agent
        response = await export_agent.run_async(
            query=f"Prepare export in {request.format} format with filters: {request.filters}",
            context={"messages": messages, "include_metadata": request.include_metadata}
        )

        return ExportResponse(
            export_id=export_id,
            status="completed",
            format=request.format,
            file_path=f"/downloads/{export_id}.{request.format}",
            file_size=1024,
            created_at=datetime.now().isoformat()
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error preparing export: {str(e)}"
        )


@router.post("/generate")
async def generate_export(request: GenerateExportRequest):
    """Generate export from SQL query with mock data."""
    try:
        # Parse query and get mock data
        data = parse_query_and_get_data(request.query)
        
        # Convert to requested format
        if request.format.lower() == "csv":
            csv_content = convert_to_csv(data)
            
            # Return as downloadable file
            return StreamingResponse(
                iter([csv_content]),
                media_type="text/csv",
                headers={"Content-Disposition": f"attachment; filename=export_{datetime.now().timestamp()}.csv"}
            )
        
        elif request.format.lower() == "json":
            return {
                "status": "success",
                "format": "json",
                "data": data,
                "row_count": len(data),
                "timestamp": datetime.now().isoformat()
            }
        
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported format: {request.format}"
            )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating export: {str(e)}"
        )


@router.post("/batch")
async def batch_export(
    session_ids: List[str],
    export_format: str = "json"
) -> Dict[str, Any]:
    """Export multiple sessions as batch."""
    try:
        batch_data = {}

        for session_id in session_ids:
            messages = session_manager.get_messages(session_id)
            batch_data[session_id] = {
                "messages": len(messages),
                "timestamp": datetime.now().isoformat()
            }

        return {
            "status": "success",
            "format": export_format,
            "sessions_exported": len(session_ids),
            "data": batch_data
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error in batch export: {str(e)}"
        )


@router.get("/templates")
async def get_export_templates() -> Dict[str, List[str]]:
    """Get available export templates."""
    return {
        "json": ["minimal", "detailed", "with_metadata"],
        "csv": ["flat", "normalized"],
        "excel": ["single_sheet", "multi_sheet"],
        "pdf": ["report", "summary"]
    }


@router.post("/schedule")
async def schedule_export(
    session_id: str,
    export_format: str,
    schedule: str = "daily"  # "once", "daily", "weekly"
) -> Dict[str, Any]:
    """Schedule periodic exports."""
    return {
        "status": "scheduled",
        "session_id": session_id,
        "format": export_format,
        "schedule": schedule,
        "next_export": datetime.now().isoformat()
    }
