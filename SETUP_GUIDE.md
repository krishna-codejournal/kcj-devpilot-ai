# DevPilot AI - Complete Setup Guide

## Overview

This is a complete, production-ready DevPilot AI platform that includes:
- **Backend**: FastAPI with async support, RAG system, agent framework
- **Frontend**: React with TypeScript, Vite, modern UI components
- **Features**: File upload, data analysis, issue detection, export functionality

## System Requirements

| Component | Version | Notes |
|-----------|---------|-------|
| Python | 3.10+ | Backend runtime |
| Node.js | 18+ | Frontend toolchain |
| npm | 9+ | Package manager |
| RAM | 4GB+ | Recommended minimum |
| Disk | 500MB | For dependencies and uploads |

## Step-by-Step Installation

### Part 1: Backend Setup (30 seconds)

1. **Open terminal and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Create Python virtual environment:**
   ```bash
   python -m venv .venv
   ```

3. **Activate virtual environment:**
   
   **Windows:**
   ```bash
   .venv\Scripts\activate
   ```
   
   **macOS/Linux:**
   ```bash
   source .venv/bin/activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
   
   This installs:
   - fastapi 0.104.1 - Web framework
   - uvicorn 0.24.0 - ASGI server
   - pandas 2.1.3 - Data processing
   - sentence-transformers - ML embeddings
   - openpyxl - Excel support
   - And more...

5. **Verify installation:**
   ```bash
   python -c "import fastapi; print(f'FastAPI {fastapi.__version__} installed')"
   ```

### Part 2: Backend Configuration (15 seconds)

The `.env` file is pre-configured in `backend/` directory:

```env
DEBUG=True
APP_NAME=DevPilot AI
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0
RAG_TOP_K=5
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

For custom configuration, edit `backend/.env`

### Part 3: Start Backend (5 seconds)

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

**Test it:**
- API Docs: http://localhost:8000/docs
- Health Check: http://localhost:8000/health
- Status: http://localhost:8000/status

### Part 4: Frontend Setup (30 seconds)

**In a NEW terminal (keep backend running):**

1. **Navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   ```
   
   This installs ~300 packages including:
   - React 18.2.0
   - TypeScript 5.2.2
   - Vite 5.0.8
   - Axios for API calls
   - React Icons for UI

3. **Verify installation:**
   ```bash
   npm --version
   node --version
   ```

### Part 5: Frontend Configuration (5 seconds)

The `.env` file is pre-configured:

```env
VITE_API_URL=http://localhost:8000
```

If backend is on different port, update accordingly.

### Part 6: Start Frontend (5 seconds)

```bash
npm run dev
```

Expected output:
```
  VITE v5.0.8  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

## Testing the Installation

### Test Backend APIs

1. **Upload a file:**
   ```bash
   curl -X POST http://localhost:8000/api/qa/upload \
     -F "file=@sample.csv"
   ```

2. **Query data:**
   ```bash
   curl -X POST http://localhost:8000/api/qa/query \
     -H "Content-Type: application/json" \
     -d '{"query": "What is the average?", "session_id": "test"}'
   ```

3. **Get history:**
   ```bash
   curl http://localhost:8000/api/qa/history/test
   ```

### Test Frontend

1. Open http://localhost:5173 in browser
2. Try uploading a CSV file
3. Ask questions about the data
4. Switch between modules (QA, Issues, Export)

## Project Architecture

### Backend Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app initialization
│   ├── config.py                  # Configuration (43 settings)
│   │
│   ├── agents/                    # AI agents
│   │   └── __init__.py           # BaseAgent, QAAgent, IssueAgent, ExportAgent
│   │
│   ├── api/                       # HTTP routers
│   │   ├── __init__.py
│   │   ├── qa.py                 # Q&A endpoints (5 routes)
│   │   ├── issues.py             # Issue detection endpoints (4 routes)
│   │   └── export.py             # Export endpoints (5 routes)
│   │
│   ├── memory/                    # Session management
│   │   └── __init__.py           # ConversationMemory, SessionManager
│   │
│   ├── rag/                       # RAG system
│   │   └── __init__.py           # EmbeddingService, Chunker, VectorStore
│   │
│   ├── tools/                     # Tool registry
│   │   └── __init__.py           # Tool functions and registry
│   │
│   └── schemas/                   # Data models
│       └── __init__.py           # Pydantic models
│
├── data/
│   ├── chroma/                   # Vector database storage
│   └── uploads/                  # User file uploads
│
├── requirements.txt              # Python dependencies
├── .env                         # Configuration
└── pyproject.toml               # Project metadata
```

### Frontend Structure

```
frontend/
├── src/
│   ├── App.tsx                  # Main app component
│   ├── main.tsx                 # React entry point
│   ├── App.css                  # App styles
│   ├── index.css                # Global styles
│   │
│   ├── components/
│   │   ├── Common/
│   │   │   ├── Header.tsx       # App header
│   │   │   ├── MessageList.tsx  # Chat messages
│   │   │   └── InputBox.tsx     # Message input
│   │   └── Module/
│   │       ├── ChatPanel.tsx    # Main chat interface
│   │       └── Sidebar.tsx      # Module navigation
│   │
│   ├── api/
│   │   ├── client.ts            # Axios client
│   │   ├── qa.ts                # Q&A API functions
│   │   ├── issues.ts            # Issues API functions
│   │   └── export.ts            # Export API functions
│   │
│   ├── hooks/
│   │   ├── useChat.ts           # Chat logic
│   │   ├── useSession.ts        # Session management
│   │   └── useLocalStorage.ts   # Persistent storage
│   │
│   └── types/
│       └── index.ts             # TypeScript definitions
│
├── public/                      # Static assets
├── dist/                        # Build output
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── vite.config.ts               # Vite config
└── .env                         # Frontend config
```

## Data Flow

### Request Flow

```
User Input (Frontend)
    ↓
InputBox Component
    ↓
useChat Hook → API Client
    ↓
Axios (HTTP POST)
    ↓
Backend FastAPI Router (/api/qa/query)
    ↓
Agent Processing (ReAct Pattern)
    ↓
Tool Execution (RAG Retrieval, Validation)
    ↓
LLM Response Generation
    ↓
Stream Back to Frontend (SSE)
    ↓
MessageList Component Display
```

### Session Flow

```
Session Created (useSession Hook)
    ↓
Stored in localStorage
    ↓
Sent with every API request
    ↓
Backend SessionManager tracks conversation
    ↓
Messages stored in-memory (deque, max 100)
    ↓
History retrievable via /history endpoint
    ↓
Session clearable via /session/{id} (DELETE)
```

## Common Tasks

### Upload a Data File

1. In frontend, look for upload area in Q&A module
2. Select CSV, XLSX, or XLS file
3. System will:
   - Save file to `backend/uploads/`
   - Extract schema and statistics
   - Index content using embeddings
   - Make available for queries

### Query Data

1. Upload a file first
2. Type question in InputBox (e.g., "What's the average sales?")
3. System will:
   - Create query embedding
   - Search for relevant data chunks
   - Generate answer using LLM
   - Stream response back
   - Store in conversation history

### Detect Issues

1. Switch to "Issue Detection" module
2. Upload data or query existing
3. System will:
   - Analyze data quality
   - Detect anomalies
   - Classify severity
   - Provide recommendations

### Export Data

1. Switch to "Export Data" module
2. Choose format (JSON, CSV, Excel, PDF)
3. Configure filters and options
4. Download or schedule export

## Performance Tips

1. **For Large Files:**
   - Keep under 100MB
   - Use CSV instead of Excel
   - Process in chunks

2. **For Better Responses:**
   - Ask specific questions
   - Provide context
   - Use proper file structure

3. **For Production:**
   - Replace in-memory storage with databases
   - Use Redis for caching
   - Configure CORS properly
   - Set up logging and monitoring

## Troubleshooting

### Backend won't start

**Error: "Address already in use"**
```bash
# Change port
python -m uvicorn app.main:app --port 8001
```

**Error: "Module not found"**
```bash
# Ensure venv is active
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

**Error: "ModuleNotFoundError: No module named 'fastapi'"**
```bash
# Reinstall dependencies
pip install --upgrade --force-reinstall -r requirements.txt
```

### Frontend won't start

**Error: "Port 5173 already in use"**
```bash
npm run dev -- --port 5174
```

**Error: "Cannot find module"**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**API connection errors**
```bash
# Check backend is running
curl http://localhost:8000/health

# Verify .env has correct API URL
cat .env  # Check VITE_API_URL
```

### Data not being indexed

1. Check file format (CSV, XLSX, XLS only)
2. Check file size (< 50MB)
3. Verify backend logs for errors
4. Check `backend/uploads/` directory

## Next Steps

1. **Customize:**
   - Edit configuration in `backend/.env`
   - Modify components in `frontend/src/components/`
   - Add new tools in `backend/app/tools/`

2. **Integrate LLM:**
   - Get API key (OpenAI, Anthropic, etc.)
   - Update `backend/config.py`
   - Modify agent code if needed

3. **Database:**
   - Replace in-memory store with PostgreSQL
   - Use Chroma DB for vectors
   - Configure sessions in database

4. **Deployment:**
   - Containerize with Docker
   - Deploy on Heroku, AWS, GCP, or Azure
   - Set up CI/CD pipeline

## Support & Documentation

- **Backend Docs**: http://localhost:8000/docs (when running)
- **FastAPI**: https://fastapi.tiangolo.com/
- **React**: https://react.dev/
- **Vite**: https://vitejs.dev/

---

**Ready? Run:** `python -m uvicorn app.main:app --reload` in backend, and `npm run dev` in frontend!
