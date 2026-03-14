# Technical Write-up Assistant — Setup Guide

## ✅ Implementation Complete

All 7 phases of the MVP have been implemented:
- Phase 1: Project Scaffolding ✅
- Phase 2: Article Wizard + Outline Generation ✅
- Phase 3: Full Article Draft + Section Regeneration ✅
- Phase 4: Diagrams (Mermaid.js Intelligence) ✅
- Phase 5: Export (Medium-ready Markdown) ✅
- Phase 6: Publishing Workflow (Approval-Gated) ✅
- Phase 7: Knowledge Strategy (3-tier KB) ✅

## Quick Start (5 minutes)

### 1. Install Dependencies

**Backend:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Configure Environment

```bash
# Copy the template
cp .env.example .env

# Edit .env and add your Anthropic API key
# ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Start Services

**Terminal 1 - Backend:**
```bash
python -m uvicorn backend.main:app --reload
```
Backend runs at: `http://localhost:8000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs at: `http://localhost:3000`

### 4. Verify Everything Works

```bash
# Check backend health
curl http://localhost:8000/api/health

# Open in browser
open http://localhost:3000
```

## Workflow

### Step 1: Create Article
- Go to `/new`
- Fill in title, topic, audience, style, depth
- Click "Create Article & Generate Outline"

### Step 2: Review Outline
- AI generates an outline with sections
- Edit section titles, types, and descriptions
- Click "Generate Article Draft"

### Step 3: Edit Draft
- AI generates each section (streaming)
- Review and refine sections
- Click "Regenerate" to rewrite individual sections

### Step 4: Add Diagrams (Optional)
- AI suggests relevant Mermaid diagrams
- Edit diagram code directly
- Diagrams are embedded in export

### Step 5: Export
- Review Medium-ready Markdown
- Copy to clipboard or download .md file
- Preview formatting and validation status

### Step 6: Publish (Approval-Gated)
- Validate article for publishing
- Explicit checkbox approval required
- Confirms article was reviewed before publishing

## Architecture Overview

### Backend (`/backend`)
- **FastAPI** async REST API
- **Anthropic SDK** for Claude integration
- **SQLAlchemy** for SQLite persistence
- **6 Route Modules:**
  - `articles.py` - Article creation, outline, draft generation
  - `diagrams.py` - Mermaid diagram suggestions
  - `export.py` - Markdown export and validation
  - `publish.py` - Publishing with approval gate
  - `knowledge.py` - Knowledge base management
  - `health.py` - Health checks

- **6 Service Modules:**
  - `writer_engine.py` - Core Claude AI integration with streaming
  - `diagram_service.py` - Mermaid diagram generation
  - `export_service.py` - Article to Markdown conversion
  - `publish_service.py` - Publisher interface & implementations
  - `knowledge_service.py` - 3-tier knowledge grounding
  - `prompt_loader.py` - Loads prompts from .txt files

### Frontend (`/frontend`)
- **Next.js 14** with App Router
- **React** + TypeScript
- **Tailwind CSS** for styling
- **Mermaid.js** for diagram rendering
- **TanStack Query** for data caching
- **Zustand** for state management
- **8 Pages:**
  - `/` - Dashboard
  - `/new` - Article wizard
  - `/article/[id]/outline` - Outline editor
  - `/article/[id]/editor` - Article editor
  - `/article/[id]/diagrams` - Diagram panel
  - `/article/[id]/export` - Export & download
  - `/article/[id]/publish` - Publishing workflow

## Knowledge Base (Tier 3)

### Initialize Knowledge Base
```bash
curl http://localhost:8000/api/knowledge/initialize
```

Creates structure:
```
knowledge/
├── topics/           # Domain-specific knowledge
├── patterns/         # Architectural patterns
├── examples/         # Code examples
└── insights/         # Personal insights
```

### How to Use
1. Add `.md` files to knowledge folders
2. System automatically injects relevant knowledge into generation prompts
3. Restart backend to reload changes

## Cost Optimization

The system uses a staged generation workflow to minimize API costs:
- **Haiku model** (~$0.00) - Topic analysis
- **Sonnet model** (~$0.05-$0.15) - Outline and article generation
- Section-level regeneration avoids full-article rewrites
- Streaming UI provides real-time feedback

## API Endpoints Summary

### Articles
- `POST /api/articles/` - Create article
- `GET /api/articles/{id}` - Get article
- `POST /api/articles/{id}/analyze` - Analyze topic
- `POST /api/articles/{id}/outline` - Generate outline
- `POST /api/articles/{id}/draft` - Generate draft (streaming)
- `POST /api/articles/{id}/sections/{section_id}/regenerate` - Regenerate section

### Diagrams
- `POST /api/diagrams/{article_id}/suggest` - Suggest diagrams
- `POST /api/diagrams/{article_id}/generate` - Custom diagram

### Export
- `GET /api/export/{article_id}/markdown` - Get Markdown
- `POST /api/export/{article_id}/download/markdown` - Download .md file
- `GET /api/export/{article_id}/validate` - Validate export

### Publishing
- `GET /api/publish/platforms` - Available platforms
- `POST /api/publish/{article_id}/validate` - Validate for publishing
- `POST /api/publish/{article_id}/publish` - Publish (approval-gated)

### Knowledge
- `GET /api/knowledge/status` - KB status
- `GET /api/knowledge/available-files` - List files
- `GET /api/knowledge/initialize` - Initialize KB structure
- `GET /api/knowledge/strategy` - Documentation

## Future Enhancements

Not in MVP (can be added later):
1. **Tier 2 Knowledge**: Web search tool use for public documentation
2. **Cover Images**: Ideogram API integration (Phase 9)
3. **Content Repurposing**: LinkedIn, Dev.to, carousel formats
4. **Direct Medium API**: Direct publishing (currently manual export)
5. **Topic Discovery**: AI-suggested trending topics
6. **Multi-language**: Article translation
7. **Real-time Collaboration**: Multi-user editing

## Troubleshooting

### Backend Won't Start
```
Error: ANTHROPIC_API_KEY not found
→ Check .env file has your API key
```

### Frontend Can't Connect to Backend
```
CORS error
→ Ensure backend is running on localhost:8000
→ Check FRONTEND_URL in .env
```

### Streaming Not Working
```
Draft generation stalls
→ Check backend console for errors
→ Verify Anthropic API key is valid
→ Check rate limits
```

### Database Issues
```
SQLite errors
→ Delete writeup_assistant.db to reset
→ Backend will recreate on startup
```

## Development Notes

### Adding a New Route
1. Create `backend/api/routes/my_feature.py`
2. Add to `backend/main.py`: `app.include_router(routes.my_feature.router)`
3. Include in `backend/api/routes/__init__.py`

### Adding a New Service
1. Create `backend/services/my_service.py`
2. Import in routes that use it
3. Add to `backend/services/__init__.py`

### Modifying Prompts
1. Edit `.txt` files in `backend/prompts/`
2. No code changes needed - PromptLoader reads at runtime
3. Changes take effect immediately on next API call

## Performance Tips

- Keep article outline to 8-12 sections (optimal for generation)
- Shorter depths generate faster than comprehensive
- Diagrams are optional - skip for faster export
- Use section regeneration instead of full draft regen
- Local KB should contain focused, relevant knowledge

## Support

See CLAUDE.md for architecture decisions and CLAUDE_CODE usage.
