# DevPilot AI - Installation Verification Checklist

Use this checklist to verify your installation is complete and working.

## ✅ Pre-Installation Requirements

- [ ] Python 3.10+ installed (`python --version`)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] Git installed (optional, for version control)

## ✅ Backend Setup

### Directory Structure
- [ ] `backend/` folder exists
- [ ] `backend/app/` folder exists with:
  - [ ] `main.py`
  - [ ] `config.py`
  - [ ] `__init__.py`
  - [ ] `agents/` folder
  - [ ] `api/` folder
  - [ ] `memory/` folder
  - [ ] `rag/` folder
  - [ ] `tools/` folder
  - [ ] `schemas/` folder

### Files
- [ ] `backend/requirements.txt` exists
- [ ] `backend/.env` exists and configured
- [ ] `backend/pyproject.toml` exists
- [ ] `backend/.venv/` virtual environment created

### Python Dependencies
Run this to verify:
```bash
cd backend
.venv\Scripts\activate  # or source .venv/bin/activate
pip list
```

- [ ] `fastapi` 0.104.1+
- [ ] `uvicorn[standard]` 0.24.0+
- [ ] `pandas` 2.1.3+
- [ ] `sentence-transformers` installed
- [ ] `numpy` installed
- [ ] `openpyxl` installed
- [ ] `python-multipart` installed
- [ ] `pydantic` 2.5.0+
- [ ] `python-dotenv` 1.0.0+

## ✅ Backend Verification

### API Availability
Start backend:
```bash
cd backend
python -m uvicorn app.main:app --reload
```

- [ ] Server starts without errors
- [ ] Message shows: "Uvicorn running on http://127.0.0.1:8000"

### Health Checks
```bash
curl http://localhost:8000/health
curl http://localhost:8000/status
curl http://localhost:8000/
```

- [ ] `/health` returns `{"status": "healthy", ...}`
- [ ] `/status` returns API status
- [ ] `/` returns app info

### API Documentation
- [ ] http://localhost:8000/docs opens (Swagger UI)
- [ ] http://localhost:8000/redoc opens (ReDoc)
- [ ] All endpoints listed:
  - [ ] `/api/qa/*` (QA endpoints)
  - [ ] `/api/issues/*` (Issue endpoints)
  - [ ] `/api/export/*` (Export endpoints)

### Directory Permissions
- [ ] `backend/uploads/` writable
- [ ] `backend/data/` writable
- [ ] `backend/data/chroma/` writable

## ✅ Frontend Setup

### Directory Structure
- [ ] `frontend/` folder exists
- [ ] `frontend/src/` folder exists with:
  - [ ] `App.tsx`
  - [ ] `main.tsx`
  - [ ] `components/` folder
  - [ ] `api/` folder
  - [ ] `hooks/` folder

### Files
- [ ] `frontend/package.json` exists and updated
- [ ] `frontend/.env` configured
- [ ] `frontend/tsconfig.json` exists
- [ ] `frontend/vite.config.ts` exists
- [ ] `frontend/node_modules/` directory exists (after npm install)

### Node Dependencies
Run this to verify:
```bash
cd frontend
npm list react react-dom axios vite
```

- [ ] `react` 18.2.0+
- [ ] `react-dom` 18.2.0+
- [ ] `axios` 1.6.0+
- [ ] `vite` 5.0.0+
- [ ] `typescript` 5.2.0+

## ✅ Frontend Verification

### Development Server
Start frontend:
```bash
cd frontend
npm run dev
```

- [ ] Server starts without errors
- [ ] Message shows: "Local: http://localhost:5173"

### Application Access
- [ ] Open http://localhost:5173
- [ ] Application loads without errors
- [ ] Components visible:
  - [ ] Header with app title
  - [ ] Sidebar with modules
  - [ ] Chat panel in main area

### Styling
- [ ] No console CSS errors
- [ ] Responsive layout (try resizing)
- [ ] Colors match design (purple gradient header)
- [ ] Buttons have hover effects

## ✅ Backend-Frontend Integration

### API Connectivity
With both servers running:

1. Open browser console (F12)
2. Go to http://localhost:5173
3. Check Network tab

- [ ] No CORS errors
- [ ] No 404 errors for API calls
- [ ] Requests go to `http://localhost:8000`

### Functional Tests
1. Upload a test file (create `test.csv`):
   ```csv
   Name,Value
   A,100
   B,200
   ```

2. Click upload button
   - [ ] File uploads without error
   - [ ] Success message appears
   - [ ] Backend logs show processing

3. Send a question
   - [ ] Message appears in chat
   - [ ] Backend processes request
   - [ ] Response appears in chat (or loading state)

4. Switch modules
   - [ ] Module switches without error
   - [ ] UI updates correctly
   - [ ] Can interact with new module

## ✅ Configuration Verification

### Backend Config
Check `backend/.env`:
```bash
cd backend
cat .env
```

- [ ] `DEBUG=True`
- [ ] `APP_NAME=DevPilot AI`
- [ ] `CORS_ORIGINS` includes frontend URL
- [ ] All settings have values

### Frontend Config
Check `frontend/.env`:
```bash
cd frontend
cat .env
```

- [ ] `VITE_API_URL=http://localhost:8000`
- [ ] No trailing slash on API URL

## ✅ Build Verification

### Backend Build
```bash
cd backend
# Should have no errors
python -c "from app.main import app; print('Backend imports OK')"
python -c "from app.agents import BaseAgent; print('Agents OK')"
python -c "from app.memory import SessionManager; print('Memory OK')"
python -c "from app.rag import EmbeddingService; print('RAG OK')"
python -c "from app.tools import ToolRegistry; print('Tools OK')"
```

- [ ] All imports successful
- [ ] No module errors

### Frontend Build
```bash
cd frontend
npm run build
```

- [ ] Build completes without errors
- [ ] `dist/` folder created
- [ ] No TypeScript errors
- [ ] No ESLint warnings (can ignore if desired)

## ✅ Advanced Verification

### Backend Endpoints Test
```bash
# Test QA endpoints
curl -X POST http://localhost:8000/api/qa/query \
  -H "Content-Type: application/json" \
  -d '{"query":"test","session_id":"test_session"}'
```

- [ ] Returns 200 status
- [ ] Response has expected fields

### Frontend Performance
Open DevTools (F12) → Performance tab:

- [ ] First contentful paint < 2 seconds
- [ ] No console errors
- [ ] Memory usage reasonable (~50-100MB)

### Documentation Verification

Check files exist and are readable:

- [ ] `README.md` - Main documentation
- [ ] `QUICKSTART.md` - Quick start guide
- [ ] `SETUP_GUIDE.md` - Detailed setup
- [ ] Can open in text editor
- [ ] Content makes sense

## ✅ Troubleshooting

If any checks fail, use these resources:

1. **Backend Issues:**
   - Check `backend/requirements.txt` installed all packages
   - Verify Python version: `python --version`
   - Check file permissions on `uploads/` and `data/`
   - See SETUP_GUIDE.md "Troubleshooting" section

2. **Frontend Issues:**
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules: `rm -rf node_modules`
   - Reinstall: `npm install`
   - See SETUP_GUIDE.md "Troubleshooting" section

3. **Integration Issues:**
   - Verify both servers running on correct ports
   - Check CORS configuration in backend
   - Verify `.env` files in both projects
   - Check browser console for errors

## 🎉 Success!

If all checks pass:

1. ✅ Backend is running and healthy
2. ✅ Frontend is running and connected
3. ✅ All modules are available
4. ✅ System is ready to use

### Next Steps

1. **Upload Test Data:**
   ```bash
   # Create sample.csv
   Name,Sales
   Product A,1000
   Product B,2000
   Product C,1500
   ```

2. **Test Queries:**
   - "What is the total sales?"
   - "Which product has highest sales?"
   - "Calculate average sales"

3. **Test Other Modules:**
   - Try Issue Detection
   - Try Data Export

4. **Explore Code:**
   - Read `backend/app/agents/__init__.py`
   - Read `frontend/src/hooks/useChat.ts`
   - Review API implementations

## 📞 Getting Help

- **Setup Issues:** See SETUP_GUIDE.md
- **API Questions:** Check http://localhost:8000/docs
- **Code Questions:** Review inline comments
- **React Questions:** Check frontend components

---

**Ready?** Run both servers and start using DevPilot AI! 🚀

Quick command reference:
```bash
# Terminal 1 - Backend
cd backend && python -m uvicorn app.main:app --reload

# Terminal 2 - Frontend  
cd frontend && npm run dev

# Then open: http://localhost:5173
```
