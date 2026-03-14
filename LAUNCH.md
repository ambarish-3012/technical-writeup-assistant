# 🚀 Launch Technical Write-up Assistant

## Option 1: Automated Setup (Recommended)

### Windows
```bash
# Run the launcher
run.bat
```

### Mac/Linux
```bash
# Run the launcher
chmod +x run.sh
./run.sh
```

This will:
1. ✅ Check for `.env` configuration
2. ✅ Create Python virtual environment
3. ✅ Install backend dependencies
4. ✅ Install frontend dependencies
5. ✅ Show you how to start services

---

## Option 2: Manual Setup (Step-by-Step)

### Step 1: Configure Environment
```bash
# Copy the template
cp .env.example .env

# Edit .env and add your Anthropic API key
# ANTHROPIC_API_KEY=sk-ant-xxxxx
```

### Step 2: Setup Backend

**Create virtual environment:**
```bash
python -m venv venv
```

**Activate it:**

**Windows:**
```bash
venv\Scripts\activate.bat
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

**Install dependencies:**
```bash
pip install -r requirements.txt
```

### Step 3: Setup Frontend

```bash
cd frontend
npm install
cd ..
```

### Step 4: Start Backend

Keep this terminal running:
```bash
python -m uvicorn backend.main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

### Step 5: Start Frontend

Open a **new terminal** and run:
```bash
cd frontend
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
```

### Step 6: Open in Browser

Visit: **http://localhost:3000**

---

## ✅ Verification

Check that everything is running:

**Backend Health:**
```bash
curl http://localhost:8000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Technical Write-up Assistant",
  "version": "0.1.0"
}
```

**Frontend:**
Should load without errors at http://localhost:3000

---

## 🎯 First Use

1. Go to **http://localhost:3000**
2. Click **"Create New Article"**
3. Fill in:
   - **Title**: "Why Many Microservices Architectures Fail"
   - **Topic**: "Microservices Architecture"
   - **Audience**: "Advanced"
   - **Style**: "Deep Dive"
   - **Depth**: "Comprehensive"
4. Click **"Create Article & Generate Outline"**
5. Review the outline and click **"Generate Article Draft"**
6. Watch the AI generate each section in real-time!

---

## 🔧 Troubleshooting

### "ANTHROPIC_API_KEY not found"
```
Solution: Check .env file has your API key
Edit .env: ANTHROPIC_API_KEY=sk-ant-xxxxx
```

### "Port 8000 already in use"
```bash
# Use a different port
python -m uvicorn backend.main:app --reload --port 8001
# Then in frontend .env: NEXT_PUBLIC_API_URL=http://localhost:8001
```

### "Port 3000 already in use"
```bash
# Use a different port
cd frontend
npm run dev -- -p 3001
```

### "ModuleNotFoundError: No module named 'anthropic'"
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### "Cannot find module '@radix-ui/react-dialog'"
```bash
# Reinstall frontend dependencies
cd frontend
npm install
```

### "CORS error in browser console"
```
Make sure:
1. Backend is running on http://localhost:8000
2. Frontend is running on http://localhost:3000
3. .env has FRONTEND_URL=http://localhost:3000
```

---

## 📚 API Endpoints

Once running, explore the API:

- **Health**: http://localhost:8000/api/health
- **Swagger Docs**: http://localhost:8000/docs *(auto-generated)*
- **ReDoc Docs**: http://localhost:8000/redoc *(auto-generated)*

---

## 💡 Tips

- **Keep both terminals open** - Backend in one, Frontend in another
- **Watch the console** - Errors will help debug issues
- **First generation takes 30-60 seconds** - Claude generates high-quality content
- **Refresh browser** if something looks broken
- **Check .env** before asking for help

---

## 🎉 You're Ready!

The application is now running locally. Start creating architect-level technical articles with AI!

Need help? Check:
- `README.md` - Project overview
- `SETUP.md` - Detailed setup guide
- `CLAUDE.md` - Architecture decisions
