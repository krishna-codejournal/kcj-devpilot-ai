# DevPilot AI - Developer Notes

Internal documentation for developers working on or extending DevPilot AI.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                  │
│                                                     │
│  Components → Hooks → API Client → HTTP Requests  │
└────────────────────┬────────────────────────────────┘
                     │ JSON/HTTP
                     ↓
┌─────────────────────────────────────────────────────┐
│                  Backend (FastAPI)                  │
│                                                     │
│  Routes → Validation → Agents → Tools → Response   │
│            ↓                                         │
│         Memory/Sessions                             │
│            ↓                                         │
│         RAG/Embeddings                              │
│            ↓                                         │
│         Local Storage                               │
└─────────────────────────────────────────────────────┘
```

## 📚 Key Modules

### Backend Modules

#### 1. **app.main** - Application Entry
- Creates FastAPI instance
- Configures middleware (CORS)
- Registers routers
- Provides health checks

**Key Functions:**
- `app` - FastAPI application
- `health_check()` - Health endpoint
- `get_status()` - Status endpoint

#### 2. **app.config** - Configuration
- Loads environment variables
- Defines 43 settings
- Development defaults

**Key Settings:**
- `DEBUG` - Development mode
- `LLM_MODEL` - Language model
- `RAG_TOP_K` - Search results count
- `CORS_ORIGINS` - Allowed origins

#### 3. **app.agents** - AI Agents
- BaseAgent with ReAct pattern
- Specialized agents (QA, Issue, Export)
- Streaming support

**Agent Pattern:**
```
Thought → "What should I do?"
Action → Execute tool (rag_retrieve, validate_sql, etc.)
Observation → "What happened?"
... repeat ...
Final Answer → Return response
```

**Key Classes:**
- `BaseAgent` - Core logic
- `QAAgent` - Data analysis
- `IssueAgent` - Issue detection
- `ExportAgent` - Data export

#### 4. **app.api.qa** - QA Router
5 endpoints for data analysis.

**Endpoints:**
- `POST /upload` - Upload files
- `POST /query` - Ask questions
- `GET /stream` - Stream responses
- `GET /history` - Get history
- `DELETE /session` - Clear session

#### 5. **app.api.issues** - Issue Router
4 endpoints for issue detection.

**Endpoints:**
- `POST /detect` - Find issues
- `POST /analyze` - Deep analysis
- `GET /history` - Get history
- `DELETE /clear` - Clear session

#### 6. **app.api.export** - Export Router
5 endpoints for data export.

**Endpoints:**
- `POST /prepare` - Prepare export
- `POST /generate` - Generate export
- `POST /batch` - Batch export
- `GET /templates` - List templates
- `POST /schedule` - Schedule export

#### 7. **app.memory** - Session Management
In-memory session and conversation storage.

**Key Classes:**
- `ConversationMemory` - Message storage (deque)
- `SessionManager` - Global session manager

**Important:** 
- Max 100 messages per session
- Messages auto-timestamped
- For production, use database

#### 8. **app.rag** - Retrieval-Augmented Generation
Semantic search and embeddings.

**Key Classes:**
- `EmbeddingService` - Generate embeddings (384-dim)
- `SemanticChunker` - Split content
- `SimpleVectorStore` - Store & search vectors

**Key Functions:**
- `index_excel_file()` - Index uploaded file
- `retrieve_documents()` - Search vectors

**Important:**
- Uses all-MiniLM-L6-v2 model
- Cosine similarity search
- Top-K results by default

#### 9. **app.tools** - Tool Registry
Extensible function registry for agents.

**Built-in Tools:**
- `rag_retrieve` - Search documents (top-5)
- `validate_sql` - SQL validation
- `knowledge_base` - Predefined knowledge

**Adding New Tools:**
```python
def my_tool(input_str: str) -> str:
    # Your implementation
    return result

ToolRegistry.register("my_tool", my_tool)
```

#### 10. **app.schemas** - Data Models
Pydantic models for validation.

**Key Models:**
- `QueryRequest` - User query
- `QueryResponse` - Agent response
- `Message` - Chat message
- `UploadResponse` - File upload result

### Frontend Modules

#### 1. **App.tsx** - Main Component
Entry point for the React application.

**State:**
- `sessionId` - Current session
- `activeModule` - Selected module (qa/issue/export)

**Structure:**
```tsx
<App>
  <Header />
  <MainContent>
    <Sidebar />
    <ChatPanel />
  </MainContent>
</App>
```

#### 2. **components** - UI Components

**Common Components:**
- `Header.tsx` - Top navigation
- `MessageList.tsx` - Chat messages
- `InputBox.tsx` - User input

**Module Components:**
- `ChatPanel.tsx` - Main chat interface
- `Sidebar.tsx` - Module switcher

#### 3. **api** - HTTP Clients

**client.ts** - Axios configuration
```typescript
apiClient.baseURL = import.meta.env.VITE_API_URL
apiClient.headers = {'Content-Type': 'application/json'}
```

**qa.ts, issues.ts, export.ts** - Specific API functions

#### 4. **hooks** - Custom React Hooks

**useChat** - Chat logic
- `sendMessage()` - Send query
- `streamMessage()` - Stream response
- `messages` - Message history

**useSession** - Session management
- `createSession()` - New session
- `getSessionId()` - Get or create

**useLocalStorage** - Persistent storage
- Generic hook for browser storage
- Type-safe implementation

## 🔄 Data Flow

### Upload File
```
User → Select File → FormData → POST /upload
    ↓
Backend → Parse file → Extract schema → Generate embeddings
    ↓
Index in VectorStore → Save file → Return success
```

### Query Data
```
User → Type question → useChat.sendMessage()
    ↓
Axios POST to /query → Include session_id
    ↓
Backend → Validate request → Create session (if needed)
    ↓
QAAgent → Think/Action/Observe → Use tools
    ↓
RAG retrieve docs → Generate answer → Return response
    ↓
Frontend → Update messageList → Display answer
```

### Stream Response
```
User → Type question → useChat.streamMessage()
    ↓
Axios GET to /stream with session_id and query
    ↓
Backend → Send SSE stream → Word by word
    ↓
Frontend → Read stream → Show in real-time
    ↓
User sees response appearing live
```

## 🛠️ Development Tips

### Backend Development

**Hot Reload:**
```bash
python -m uvicorn app.main:app --reload
```

**Debug Mode:**
```bash
python -m uvicorn app.main:app --reload --log-level=debug
```

**Interactive API Docs:**
```
http://localhost:8000/docs
```

**Testing Endpoints:**
```bash
# Upload test
curl -F "file=@test.csv" http://localhost:8000/api/qa/upload

# Query test
curl -X POST http://localhost:8000/api/qa/query \
  -H "Content-Type: application/json" \
  -d '{"query":"test","session_id":"test_session"}'
```

### Frontend Development

**Hot Reload:**
```bash
npm run dev
```

**Build Checking:**
```bash
npm run build
```

**Type Checking:**
```bash
npm run type-check
```

**Browser DevTools:**
- F12 - Open developer tools
- Network tab - Watch API calls
- Console tab - See errors
- React DevTools extension - Debug React

## 🔌 Extension Points

### Adding New Tools

**File:** `backend/app/tools/__init__.py`

```python
def new_tool(input_str: str) -> str:
    """Tool description"""
    # Implementation
    return result

# Register it
ToolRegistry.register("new_tool", new_tool)
```

Then agents can use: `tool_name: new_tool`

### Adding New Agents

**File:** `backend/app/agents/__init__.py`

```python
class MyAgent(BaseAgent):
    async def run_async(self, query: str, context: dict) -> str:
        # Implement ReAct pattern
        # Use tools
        # Return answer
        pass
```

### Adding New API Routers

**File:** `backend/app/api/my_module.py`

```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/mymodule", tags=["mymodule"])

@router.post("/endpoint")
async def my_endpoint(data: MyRequest) -> MyResponse:
    # Implementation
    pass
```

**Register in:** `backend/app/main.py`

```python
from app.api.my_module import router as my_router
app.include_router(my_router)
```

### Adding Frontend Components

**File:** `frontend/src/components/Common/MyComponent.tsx`

```tsx
import React from 'react';
import './MyComponent.css';

interface Props {
  // Props
}

const MyComponent: React.FC<Props> = ({ /* props */ }) => {
  return (
    <div className="my-component">
      {/* JSX */}
    </div>
  );
};

export default MyComponent;
```

## 📊 Database Considerations

### Current (Development)
- In-memory storage
- SimpleVectorStore for vectors
- SessionManager for sessions
- Files in `backend/uploads/`

### For Production

**Vectors:**
- Use Chroma DB
- Or Weaviate
- Or Pinecone

**Sessions:**
- Use PostgreSQL
- Or MongoDB
- With TTL configuration

**Files:**
- Use S3 or cloud storage
- Implement cleanup jobs
- Monitor disk usage

## 🧪 Testing Guidelines

### Backend Testing
```python
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
```

### Frontend Testing
```tsx
import { render, screen } from '@testing-library/react';
import MyComponent from './MyComponent';

test('renders component', () => {
  render(<MyComponent />);
  expect(screen.getByText('...')).toBeInTheDocument();
});
```

## 📈 Performance Optimization

### Backend
- Use async/await properly
- Batch API requests
- Cache embeddings
- Limit session size
- Monitor memory usage

### Frontend
- Memoize expensive computations
- Lazy load components
- Minimize re-renders
- Optimize bundle size
- Use React.lazy() for code splitting

## 🔐 Security Checklist

- [ ] Input validation on all endpoints
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] CSRF tokens (if needed)
- [ ] Rate limiting
- [ ] HTTPS in production
- [ ] Secure headers
- [ ] Authentication
- [ ] Authorization
- [ ] Logging/Monitoring

## 📝 Code Style

### Python
- Use type hints
- Follow PEP 8
- Max 88 char line length
- Docstrings on functions
- Use async for I/O

### TypeScript/React
- Use strict mode
- Component props interfaces
- Meaningful variable names
- Comments for complex logic
- Avoid `any` type

## 🐛 Common Issues & Fixes

### Backend Issues

**Port already in use:**
```bash
python -m uvicorn app.main:app --port 8001
```

**Module import errors:**
```bash
# Ensure .venv activated
# Reinstall requirements
pip install -r requirements.txt --force-reinstall
```

**CORS errors:**
- Check CORS_ORIGINS in .env
- Check browser console for origin
- Match exactly (http://localhost:5173, not https)

### Frontend Issues

**API 404 errors:**
- Check backend running on 8000
- Check VITE_API_URL in .env
- Check endpoint spelling

**TypeScript errors:**
- Run `npm run type-check`
- Fix type mismatches
- Check API responses match types

## 📚 Reference

### Environment Variables

**Backend (.env):**
```
DEBUG=True
APP_NAME=DevPilot AI
LLM_MODEL=gpt-3.5-turbo
RAG_TOP_K=5
CORS_ORIGINS=http://localhost:5173
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:8000
```

### Endpoints

**QA:** `/api/qa/{upload,query,stream,history,session}`
**Issues:** `/api/issues/{detect,analyze,history,clear}`
**Export:** `/api/export/{prepare,generate,batch,templates,schedule}`

### Key Files

| File | Purpose |
|------|---------|
| main.py | FastAPI app |
| config.py | Settings |
| agents/__init__.py | AI agents |
| api/*.py | Routes |
| memory/__init__.py | Sessions |
| rag/__init__.py | Search |
| tools/__init__.py | Functions |
| App.tsx | React root |
| components/ | UI parts |
| api/ | HTTP clients |
| hooks/ | React logic |

## 🚀 Deployment Steps

1. **Set environment variables**
2. **Build frontend:** `npm run build`
3. **Configure production database**
4. **Run migrations** (if applicable)
5. **Start backend:** `gunicorn app.main:app -w 4`
6. **Serve frontend:** Use nginx or CDN
7. **Set up monitoring**
8. **Configure logging**
9. **Enable HTTPS**
10. **Test thoroughly**

## 📞 Developer Resources

- **FastAPI:** https://fastapi.tiangolo.com/
- **React:** https://react.dev/
- **TypeScript:** https://www.typescriptlang.org/
- **Pydantic:** https://docs.pydantic.dev/
- **Axios:** https://axios-http.com/

---

**Last Updated:** 2024
**Version:** 0.1.0
**Status:** Development Complete
