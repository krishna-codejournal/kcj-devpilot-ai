# DevPilot AI - Documentation Index

Welcome to DevPilot AI! This is your guide to the complete, ready-to-run platform.

## 🚀 START HERE

### For First-Time Users
1. **[QUICKSTART.md](QUICKSTART.md)** ← Start here! (5 minutes)
   - Quick installation steps
   - How to run the app
   - Basic testing

2. **[SETUP_GUIDE.md](SETUP_GUIDE.md)** (15 minutes)
   - Detailed installation guide
   - Troubleshooting help
   - System architecture explanation

### For Developers
3. **[README.md](README.md)** - Full project documentation
   - Architecture overview
   - Module descriptions
   - API examples
   - Deployment info

4. **[BUILD_SUMMARY.md](BUILD_SUMMARY.md)** - What was built
   - Complete file listing
   - Component descriptions
   - Statistics and metrics

5. **[VERIFICATION.md](VERIFICATION.md)** - Installation verification
   - Step-by-step checklist
   - Testing procedures
   - Troubleshooting guide

## 📋 Navigation Guide

### I want to...

#### ...get started immediately
```
QUICKSTART.md (5 min)
├── Backend setup
├── Frontend setup
└── Test it
```

#### ...understand the system
```
README.md
├── Architecture
├── Modules
├── Technology stack
└── Deployment
```

#### ...install everything properly
```
SETUP_GUIDE.md
├── Prerequisites
├── Step-by-step
├── Configuration
└── Troubleshooting
```

#### ...verify my installation
```
VERIFICATION.md
├── Prerequisites checklist
├── Backend checklist
├── Frontend checklist
├── Integration tests
└── Troubleshooting
```

#### ...understand what was built
```
BUILD_SUMMARY.md
├── Component overview
├── File listing
├── Statistics
└── Features
```

#### ...run the application
```
QUICKSTART.md → Backend:
python -m uvicorn app.main:app --reload

Frontend:
npm run dev

Then: http://localhost:5173
```

#### ...explore the code
```
Backend: backend/app/
├── main.py          # FastAPI entry
├── config.py        # Settings
├── agents/          # AI agents
├── api/             # HTTP endpoints
├── memory/          # Sessions
├── rag/             # Retrieval
├── tools/           # Functions
└── schemas/         # Data models

Frontend: frontend/src/
├── App.tsx          # Main
├── components/      # UI
├── api/             # HTTP client
├── hooks/           # Logic
└── types/           # TypeScript
```

#### ...add a new feature
1. Identify which module (backend/frontend)
2. Review existing code in that area
3. Create new file or modify existing
4. Test with running servers
5. Both servers support hot-reload

#### ...get help with errors
See **SETUP_GUIDE.md → Troubleshooting** section

#### ...deploy to production
See **README.md → Deployment** section

## 📊 File Reference

| File | Purpose | Duration |
|------|---------|----------|
| [QUICKSTART.md](QUICKSTART.md) | Quick setup | 5 min |
| [SETUP_GUIDE.md](SETUP_GUIDE.md) | Detailed setup | 15 min |
| [README.md](README.md) | Full documentation | 30 min |
| [VERIFICATION.md](VERIFICATION.md) | Check installation | 10 min |
| [BUILD_SUMMARY.md](BUILD_SUMMARY.md) | What was built | 15 min |
| [INDEX.md](INDEX.md) | This file | 5 min |

## 🗺️ Quick Reference

### Installation Commands

**Backend:**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Open:** http://localhost:5173

### Configuration

**Backend (.env):**
```env
DEBUG=True
APP_NAME=DevPilot AI
CORS_ORIGINS=http://localhost:5173
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:8000
```

### API Endpoints

**QA Module:**
- POST `/api/qa/upload` - Upload file
- POST `/api/qa/query` - Ask question
- GET `/api/qa/stream` - Stream response
- GET `/api/qa/history/{id}` - Get history
- DELETE `/api/qa/session/{id}` - Clear session

**Issue Module:**
- POST `/api/issues/detect` - Detect issues
- GET `/api/issues/history/{id}` - Get history

**Export Module:**
- POST `/api/export/prepare` - Prepare export
- GET `/api/export/templates` - List templates

Full API docs: http://localhost:8000/docs (when running)

### Project Structure

```
kcj-devpilot-ai/
├── backend/           # Python FastAPI
├── frontend/          # React TypeScript
├── data/              # Storage
└── docs/              # This documentation
```

### Technology Stack

**Backend:** FastAPI + Pandas + Sentence-Transformers + Pydantic
**Frontend:** React + TypeScript + Vite + Axios

## 🎯 Next Steps

1. **Read QUICKSTART.md** (5 min)
2. **Follow installation steps** (10 min)
3. **Run both servers** (1 min)
4. **Open http://localhost:5173** (1 min)
5. **Upload a test file** (1 min)
6. **Ask a question** (1 min)

**Total time: 20 minutes**

## ❓ FAQ

### Q: Where do I start?
A: Start with [QUICKSTART.md](QUICKSTART.md)

### Q: What if something doesn't work?
A: Check [SETUP_GUIDE.md](SETUP_GUIDE.md) → Troubleshooting

### Q: How do I verify my installation?
A: Use [VERIFICATION.md](VERIFICATION.md) checklist

### Q: What was actually built?
A: See [BUILD_SUMMARY.md](BUILD_SUMMARY.md)

### Q: How do I deploy this?
A: See [README.md](README.md) → Deployment

### Q: How do I add a new feature?
A: Review the code structure in backend/app/ or frontend/src/

### Q: Where's the API documentation?
A: http://localhost:8000/docs (when backend running)

## 🔗 Quick Links

- **Backend API Docs:** http://localhost:8000/docs
- **Application:** http://localhost:5173
- **Backend Health:** http://localhost:8000/health
- **Python Docs:** https://python.org/
- **FastAPI:** https://fastapi.tiangolo.com/
- **React:** https://react.dev/

## ⚙️ System Requirements

- **Python:** 3.10+
- **Node.js:** 18+
- **RAM:** 4GB+
- **Disk:** 500MB+
- **OS:** Windows, macOS, Linux

## 📞 Support

| Issue | Solution |
|-------|----------|
| Installation | See SETUP_GUIDE.md |
| Configuration | Check .env files |
| API errors | Check http://localhost:8000/docs |
| Frontend errors | Check browser console (F12) |
| Dependencies | Run `pip install -r requirements.txt` or `npm install` |

## 🎓 Learning Path

1. **Beginner:** QUICKSTART.md → Run app → Upload file → Ask question
2. **Intermediate:** README.md → Explore code → Modify components
3. **Advanced:** BUILD_SUMMARY.md → Add features → Deploy

## 📈 What You'll Learn

- FastAPI framework
- React with TypeScript
- AI agents and RAG systems
- Real-time streaming APIs
- Full-stack development

## 🎉 You're All Set!

Everything is configured and ready. Just follow the steps in QUICKSTART.md and you'll be running DevPilot AI in minutes!

---

**Questions?** Check the relevant documentation file above.

**Ready?** Start with [QUICKSTART.md](QUICKSTART.md)! 🚀
