# DevPilot AI - Quick Start Guide

A complete Enterprise AI Developer Productivity Platform with FastAPI backend and React frontend, ready to run locally.

## 📋 Prerequisites

- **Python 3.10+** (for backend)
- **Node.js 18+** (for frontend)
- **npm or yarn** (for frontend dependencies)

## 🚀 Quick Start

### 1. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Configure Backend

Create or update `.env` file in `backend/` directory:

```env
DEBUG=True
APP_NAME=DevPilot AI
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0
RAG_TOP_K=5
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 3. Run Backend Server

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Server will be available at: `http://localhost:8000`
- API Documentation: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 4. Frontend Setup

In a new terminal, navigate to frontend:

```bash
cd frontend
npm install
```

### 5. Configure Frontend

Frontend `.env` file is pre-configured:

```env
VITE_API_URL=http://localhost:8000
```

### 6. Run Frontend Server

```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 📁 Project Structure

```
kcj-devpilot-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration management
│   │   ├── agents/              # AI agents (QA, Issue, Export)
│   │   ├── api/                 # API routers (qa, issues, export)
│   │   ├── memory/              # Session and conversation memory
│   │   ├── rag/                 # RAG system (embeddings, retrieval)
│   │   ├── tools/               # Tool registry and implementations
│   │   └── schemas/             # Pydantic models
│   ├── requirements.txt
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── App.tsx              # Main component
    │   ├── components/
    │   │   ├── Common/          # Shared components
    │   │   └── Module/          # Module-specific components
    │   ├── api/                 # API clients
    │   ├── hooks/               # Custom React hooks
    │   └── types/               # TypeScript types
    ├── package.json
    └── .env
```

## 🎯 Key Features

### Backend Modules

1. **QA Assistant** - Data analysis and question answering
   - File upload (XLSX, XLS, CSV)
   - Semantic search and retrieval
   - Session-based conversation history
   - Streaming responses

2. **Issue Detection** - Data quality analysis
   - Detect anomalies and quality issues
   - Severity classification
   - Recommendations for improvement

3. **Data Export** - Multi-format export
   - JSON, CSV, Excel, PDF formats
   - Batch export support
   - Custom templates
   - Scheduled exports

### Frontend Modules

1. **Q&A Analysis** - Interactive data analysis interface
2. **Issue Detection** - Data quality checker
3. **Data Export** - Export in multiple formats

## 🔧 API Endpoints

### QA Module (`/api/qa/`)
- `POST /upload` - Upload data files
- `POST /query` - Ask questions about data
- `GET /stream` - Stream responses
- `GET /history/{session_id}` - Get conversation history
- `DELETE /session/{session_id}` - Clear session

### Issue Module (`/api/issues/`)
- `POST /detect` - Detect issues
- `POST /analyze` - Analyze specific issue
- `GET /history/{session_id}` - Get analysis history
- `DELETE /clear/{session_id}` - Clear session

### Export Module (`/api/export/`)
- `POST /prepare` - Prepare export
- `POST /generate` - Generate export
- `POST /batch` - Batch export multiple sessions
- `GET /templates` - Get export templates
- `POST /schedule` - Schedule exports

## 💾 Data Storage

- **In-Memory Vector Store** - For development (SimpleVectorStore)
- **Session Memory** - Conversation history (up to 100 messages)
- **File Uploads** - Saved to `backend/uploads/` directory

For production, consider:
- Chroma DB or other vector databases
- PostgreSQL or MongoDB for sessions
- Redis for caching

## 📝 Environment Variables

### Backend (.env)
```
DEBUG=True
APP_NAME=DevPilot AI
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0
LLM_MAX_TOKENS=2048
RAG_TOP_K=5
RAG_SCORE_THRESHOLD=0.7
CORS_ORIGINS=http://localhost:5173
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=xlsx,xls,csv
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

## 🧪 Testing

### Backend Health Check

```bash
curl http://localhost:8000/health
```

### Frontend Build

```bash
cd frontend
npm run build
```

## 📚 Additional Resources

- **FastAPI Documentation**: https://fastapi.tiangolo.com/
- **React Documentation**: https://react.dev/
- **Vite Documentation**: https://vitejs.dev/

## 🐛 Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
python -m uvicorn app.main:app --port 8001
```

**Module not found errors:**
```bash
# Ensure virtual environment is activated
pip install -r requirements.txt
```

### Frontend Issues

**Port 5173 already in use:**
```bash
npm run dev -- --port 5174
```

**API connection errors:**
- Ensure backend is running on `http://localhost:8000`
- Check `.env` file for correct API URL

## 📦 Building for Production

### Backend

```bash
# Install production dependencies
pip install -r requirements.txt

# Run with gunicorn (production server)
pip install gunicorn
gunicorn app.main:app -w 4 -b 0.0.0.0:8000
```

### Frontend

```bash
npm run build
# Output will be in dist/ directory
```

## 📄 License

This project is part of the DevPilot AI platform.

---

**Questions or issues?** Check the documentation in the `DevPilot-AI-Complete/` folder or review the code comments.
