
"""FastAPI application entry point"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime
from app.config import APP_NAME, APP_VERSION, CORS_ORIGINS, DEBUG
from app.api.qa import router as qa_router
from app.api.issues import router as issues_router
from app.api.export import router as export_router

# Initialize FastAPI app
app = FastAPI(
    title=APP_NAME,
    description="Enterprise AI Developer Productivity Platform",
    version=APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(qa_router)
app.include_router(issues_router)
app.include_router(export_router)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": APP_VERSION
    }


@app.get("/status")
async def get_status():
    """Get system status"""
    return {
        "api": "running",
        "timestamp": datetime.now().isoformat(),
        "version": APP_VERSION,
        "debug": DEBUG
    }


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": APP_NAME,
        "version": APP_VERSION,
        "docs": "/docs",
        "health": "/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=DEBUG)
