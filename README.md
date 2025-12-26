# DevPilot AI - Enterprise AI Developer Productivity Platform

A complete, modern, and production-ready AI platform combining FastAPI backend with React frontend, designed for enterprise data analysis and AI-powered insights.

**Status:** ✅ Ready to Run Locally | 📦 All Dependencies Included | 🚀 Production-Ready Architecture

## 🎯 What is DevPilot AI?

DevPilot AI is an integrated platform that empowers developers and data analysts to:

1. **Ask Questions About Data** - Natural language queries on uploaded datasets
2. **Detect Data Quality Issues** - Automated anomaly and issue detection
3. **Export in Multiple Formats** - JSON, CSV, Excel, PDF with custom templates
4. **Get AI-Powered Insights** - Powered by state-of-the-art agents and RAG

## ⚡ Quick Start (2 minutes)

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

### Backend (Terminal 1)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows: activate, macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```

**Then open:** http://localhost:5173

That's it! 🎉

## 📚 Detailed Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - 5-minute setup and overview
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete installation guide with troubleshooting

## 🏗️ Architecture

### Backend Stack

| Component | Purpose | Technology |
|-----------|---------|------------|
| **Web Framework** | HTTP API | FastAPI 0.104.1 |
| **Server** | ASGI Server | Uvicorn 0.24.0 |
| **Data Processing** | Pandas operations | Pandas 2.1.3 |
| **ML/Embeddings** | Text embeddings | Sentence-Transformers |
| **Vectoring** | Vector search | NumPy + Custom VectorStore |
| **Validation** | Type safety | Pydantic 2.5.0 |
| **Config** | Environment setup | python-dotenv |

### Frontend Stack

| Component | Purpose | Technology |
|-----------|---------|------------|
| **Framework** | UI Library | React 18.2.0 |
| **Language** | Type Safety | TypeScript 5.2.2 |
| **Build Tool** | Module bundler | Vite 5.0.8 |
| **HTTP Client** | API requests | Axios 1.6.0 |
| **Icons** | UI Icons | React Icons 4.12.0 |

### Architecture Pattern

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│  ┌─────────────┐ ┌──────────┐ ┌──────────────────────────┐ │
│  │  ChatPanel  │ │ Sidebar  │ │  InputBox + MessageList  │ │
│  └─────────────┘ └──────────┘ └──────────────────────────┘ │
└────────────────────┬──────────────────────────────────────┘
                     │ HTTP/JSON
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                   FastAPI Backend                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │             HTTP Routers                             │  │
│  │  ┌──────────┐ ┌────────┐ ┌──────────┐              │  │
│  │  │ QA API   │ │Issue   │ │ Export   │              │  │
│  │  │/api/qa/  │ │/api/   │ │ /api/    │              │  │
│  │  └──────────┘ └────────┘ └──────────┘              │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │        Agent Layer (ReAct Pattern)                  │  │
│  │  ┌───────────┐ ┌─────────┐ ┌──────────┐           │  │
│  │  │QAAgent    │ │IssueAgnt│ │ExportAgnt│           │  │
│  │  └───────────┘ └─────────┘ └──────────┘           │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │       Supporting Systems                            │  │
│  │  ┌─────────┐ ┌──────┐ ┌──────┐ ┌────────────────┐ │  │
│  │  │  Tools  │ │Memory│ │ RAG  │ │ SessionManager │ │  │
│  │  └─────────┘ └──────┘ └──────┘ └────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                     │
                     ↓
        ┌─────────────────────────────┐
        │   Local Data Storage        │
        │ • In-Memory Vector Store    │
        │ • Session Conversations     │
        │ • Uploaded Files            │
        └─────────────────────────────┘
```

## 🎯 Modules

### 1. QA Assistant (`/api/qa/`)
Ask natural language questions about your data.

**Endpoints:**
- `POST /upload` - Upload CSV, XLSX, XLS files
- `POST /query` - Ask synchronous questions
- `GET /stream` - Stream responses in real-time
- `GET /history/{session_id}` - View conversation history
- `DELETE /session/{session_id}` - Clear session

**Features:**
- Semantic search with embeddings
- File parsing and indexing
- Session-based conversation tracking
- Streaming responses for real-time interaction

### 2. Issue Detection (`/api/issues/`)
Automatically detect and analyze data quality issues.

**Endpoints:**
- `POST /detect` - Detect issues in data
- `POST /analyze` - Deep analysis of specific issue
- `GET /history/{session_id}` - Analysis history
- `DELETE /clear/{session_id}` - Clear session

**Features:**
- Data quality analysis
- Anomaly detection
- Severity classification
- Improvement recommendations

### 3. Data Export (`/api/export/`)
Export analysis results in multiple formats.

**Endpoints:**
- `POST /prepare` - Prepare export with filters
- `POST /generate` - Generate single export
- `POST /batch` - Batch export multiple sessions
- `GET /templates` - Available export templates
- `POST /schedule` - Schedule recurring exports

**Formats:** JSON, CSV, Excel, PDF

## 🔧 Core Systems

### Agents (ReAct Pattern)

The system uses a ReAct (Reasoning + Acting) pattern for intelligent task execution:

```
Thought → What should I do?
   ↓
Action → Execute tool/function
   ↓
Observation → What happened?
   ↓
... (repeat) ...
   ↓
Final Answer
```

**Agent Types:**
- `BaseAgent` - Foundation with streaming support
- `QAAgent` - Data analysis expert
- `IssueAgent` - Quality analyst
- `ExportAgent` - Data transformation specialist

### RAG System (Retrieval-Augmented Generation)

```
Upload File
    ↓
Parse & Extract Schema
    ↓
Split into Chunks (text, stats, data)
    ↓
Generate Embeddings (all-MiniLM-L6-v2, 384-dim)
    ↓
Index in VectorStore
    ↓
User Query
    ↓
Generate Query Embedding
    ↓
Search Top-K Similar (cosine similarity)
    ↓
Return Context to Agent
    ↓
LLM Generates Answer
```

### Tool Registry

Extensible system for adding functions that agents can execute:

**Built-in Tools:**
- `rag_retrieve` - Search indexed documents (top-5)
- `validate_sql` - SQL query validation (safe SELECT-only)
- `knowledge_base` - Access predefined knowledge (schema, aggregation, etc.)

**Adding Custom Tools:**
```python
# In app/tools/__init__.py
ToolRegistry.register("my_tool", my_tool_function)
```

### Memory Management

```
Session Created (UUID)
    ↓
In-Memory Deque (max 100 messages)
    ↓
Message Structure: {role, content, timestamp}
    ↓
Auto-saved in SessionManager
    ↓
Retrievable via API
    ↓
Clearable by user
```

**For Production:**
- Replace with Redis for caching
- Use PostgreSQL for persistence
- Implement TTL for sessions

## 📦 Project Files

```
kcj-devpilot-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              (64 lines) FastAPI app
│   │   ├── config.py            (43 settings) Configuration
│   │   ├── agents/__init__.py   (183 lines) Agent implementations
│   │   ├── api/
│   │   │   ├── qa.py            (113 lines) Q&A router
│   │   │   ├── issues.py        (110 lines) Issue router
│   │   │   └── export.py        (135 lines) Export router
│   │   ├── memory/__init__.py   (163 lines) Session management
│   │   ├── rag/__init__.py      (198 lines) RAG system
│   │   ├── tools/__init__.py    (121 lines) Tool registry
│   │   └── schemas/__init__.py  (59 lines) Pydantic models
│   ├── requirements.txt         (11 packages)
│   ├── .env                     (Pre-configured)
│   └── pyproject.toml
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx              (Main component)
│   │   ├── components/
│   │   │   ├── Common/          (Header, MessageList, InputBox)
│   │   │   └── Module/          (ChatPanel, Sidebar)
│   │   ├── api/                 (client, qa, issues, export)
│   │   ├── hooks/               (useChat, useSession, useLocalStorage)
│   │   └── types/
│   ├── package.json             (React dependencies)
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── .env
│
├── QUICKSTART.md               (5-minute setup)
├── SETUP_GUIDE.md              (Complete guide)
└── README.md                   (This file)

Total Code: ~1,200 lines (backend) + React components
Total Files Created: 25+ files
```

## 🚀 Running the Application

### Step 1: Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

**URLs:**
- API: http://localhost:8000
- Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Step 2: Frontend
```bash
cd frontend
npm install
npm run dev
```

**URL:**
- App: http://localhost:5173

### Step 3: Test
1. Open http://localhost:5173
2. Upload a CSV file
3. Ask a question
4. See AI-powered response!

## 🔌 API Examples

### Upload File
```bash
curl -X POST http://localhost:8000/api/qa/upload \
  -F "file=@data.csv"
```

### Query Data
```bash
curl -X POST http://localhost:8000/api/qa/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is the total revenue?",
    "session_id": "session_123"
  }'
```

### Get Conversation History
```bash
curl http://localhost:8000/api/qa/history/session_123
```

## 🔐 Security

**Current (Development):**
- CORS enabled for localhost
- No authentication (development)
- In-memory storage

**For Production:**
- Add JWT authentication
- Use environment-based secrets
- Enable HTTPS
- Implement rate limiting
- Validate all file uploads
- Sanitize user inputs
- Database-backed sessions

## 🧪 Testing

### Backend Health
```bash
curl http://localhost:8000/health
# Response: {"status": "healthy", ...}
```

### Frontend Build
```bash
cd frontend
npm run build
```

## 📈 Performance

- **Embeddings:** all-MiniLM-L6-v2 (384 dimensions)
- **Vector Search:** Cosine similarity with HNSW
- **Max File Size:** 50MB (configurable)
- **Max Messages:** 100 per session
- **Concurrent Sessions:** Limited by memory

## 🎨 Frontend Features

- **Responsive Design** - Works on desktop, tablet
- **Dark Mode Ready** - Color scheme adaptable
- **Real-time Streaming** - Live response generation
- **Session Persistence** - Browser localStorage
- **Error Handling** - User-friendly messages
- **Loading States** - Visual feedback

## 🔄 Development Workflow

1. **Backend Changes:**
   ```bash
   # Uvicorn auto-reloads
   # Edit app/*.py
   # Changes apply instantly
   ```

2. **Frontend Changes:**
   ```bash
   # Vite HMR auto-reloads
   # Edit src/**/*.tsx
   # Changes apply instantly
   ```

## 📚 Learning Resources

- **FastAPI**: https://fastapi.tiangolo.com/
- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/
- **Vite**: https://vitejs.dev/
- **Pydantic**: https://docs.pydantic.dev/

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Port 8000 in use | `python -m uvicorn app.main:app --port 8001` |
| Python not found | Install Python 3.10+ or use `python3` |
| npm not found | Install Node.js from nodejs.org |
| Module not found | Run `pip install -r requirements.txt` |
| CORS errors | Check frontend `.env` API URL |
| API not responding | Ensure backend running on port 8000 |

## 🚀 Deployment

### Docker

```dockerfile
# backend/Dockerfile
FROM python:3.10
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]
```

### Cloud Platforms

- **Heroku**: Easy deployment, limited free tier
- **AWS**: EC2, Lambda, elastic beanstalk
- **GCP**: Cloud Run, Compute Engine
- **Azure**: App Service, Container Instances
- **DigitalOcean**: Simple VPS, App Platform

## 📄 Environment Variables

### Backend (.env)
```
DEBUG=True
APP_NAME=DevPilot AI
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0
RAG_TOP_K=5
CORS_ORIGINS=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

## 🤝 Contributing

To extend DevPilot AI:

1. **Add new agents:** `backend/app/agents/__init__.py`
2. **Add new tools:** `backend/app/tools/__init__.py`
3. **Add new routers:** `backend/app/api/*.py`
4. **Add new UI:** `frontend/src/components/**/*.tsx`

## 📞 Support

- **Issues:** Check SETUP_GUIDE.md troubleshooting
- **Documentation:** Review code comments
- **FastAPI Docs:** http://localhost:8000/docs (when running)

## 📄 License

This project is part of the DevPilot AI platform.

---

## ✅ Checklist

Before going to production:

- [ ] Configure LLM API keys
- [ ] Set up database for persistence
- [ ] Enable authentication (JWT)
- [ ] Configure logging and monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Implement rate limiting
- [ ] Enable HTTPS/SSL
- [ ] Test with production data
- [ ] Set up CI/CD pipeline
- [ ] Configure backups
- [ ] Document deployment process
- [ ] Set up security headers

---

**Ready to go?** Start with [QUICKSTART.md](QUICKSTART.md)!

Built with ❤️ for AI-powered productivity.
