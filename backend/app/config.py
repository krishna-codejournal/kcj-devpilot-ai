"""Application configuration"""
import os
from pathlib import Path

# Base paths
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"
CHROMA_PATH = DATA_DIR / "chroma"
UPLOADS_DIR = BASE_DIR / "uploads"

# Create directories if they don't exist
UPLOADS_DIR.mkdir(exist_ok=True)
CHROMA_PATH.mkdir(parents=True, exist_ok=True)

# Application settings
APP_NAME = "DevPilot AI"
APP_VERSION = "1.0.0"
DEBUG = os.getenv("DEBUG", "True") == "True"

# API settings
API_TITLE = "DevPilot AI API"
API_DESCRIPTION = "Enterprise AI Developer Productivity Platform"
API_VERSION = "1.0.0"

# CORS settings
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

# LLM settings
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-3.5-turbo")
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0"))
LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "2048"))

# RAG settings
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSION = 384
RAG_TOP_K = int(os.getenv("RAG_TOP_K", "5"))
RAG_SCORE_THRESHOLD = float(os.getenv("RAG_SCORE_THRESHOLD", "0.7"))

# Chroma settings
CHROMA_COLLECTION = "devpilot_documents"

# File upload settings
MAX_FILE_SIZE = 52428800  # 50MB
ALLOWED_FILE_TYPES = ["xlsx", "xls", "csv"]

# SQL sandbox settings
SQL_QUERY_TIMEOUT = 30
SQL_ROW_LIMIT = 10000

# Session settings
SESSION_TIMEOUT = 86400  # 24 hours
