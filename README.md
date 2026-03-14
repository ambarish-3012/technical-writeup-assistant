# Technical Write-up Assistant

Generate architect-level technical articles with AI. Local-first application powered by Claude.

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- An Anthropic API key

### Installation

1. **Clone and setup**
```bash
cd technical-writeup-assistant

# Create .env from example
cp .env.example .env

# Add your Anthropic API key to .env
# ANTHROPIC_API_KEY=your_key_here
```

2. **Backend Setup**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

pip install -r requirements.txt

# Start the backend
python -m uvicorn backend.main:app --reload
```

Backend will be available at `http://localhost:8000`

3. **Frontend Setup** (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at `http://localhost:3000`

### Health Check

Visit `http://localhost:8000/api/health` to verify the backend is running.

## Project Structure

```
technical-writeup-assistant/
├── backend/
│   ├── main.py                 # FastAPI entry point
│   ├── api/routes/             # API endpoints
│   ├── services/               # Business logic
│   ├── models/                 # Pydantic schemas
│   ├── db/                     # SQLAlchemy setup
│   └── prompts/                # AI prompts (.txt files)
├── frontend/
│   ├── app/                    # Next.js pages
│   ├── components/             # React components
│   ├── lib/                    # Utilities and API client
│   └── store/                  # Zustand state management
├── requirements.txt
├── .env.example
└── CLAUDE.md                   # Project rules
```

## Usage

1. **Create Article**
   - Click "Create New Article" on the dashboard
   - Fill in topic, title, audience, style, and depth

2. **Generate Outline**
   - Review the AI-generated outline
   - Edit sections as needed

3. **Generate Draft**
   - AI generates article section by section
   - Review and refine content

4. **Edit & Regenerate**
   - Edit individual sections
   - Regenerate sections without rewriting entire article

5. **Export**
   - Export to Medium-ready Markdown
   - Download .md file for publishing

## Architecture

### Knowledge Strategy

The system operates on a 3-tier knowledge model:

1. **Tier 1 - Model Knowledge**: Always available. Articles are generated using the AI's built-in knowledge and the senior architect persona.

2. **Tier 2 - Public Sources**: Optional. Future integration with official documentation and engineering blogs.

3. **Tier 3 - Local KB**: Optional. Users can provide a `/knowledge` folder with custom insights.

### Generation Workflow

```
Topic Input
    ↓
Topic Analysis (cheap model)
    ↓
Outline Generation
    ↓
User Reviews Outline
    ↓
Article Draft (section by section, streaming)
    ↓
Section-level Editing & Regeneration
    ↓
Diagram Suggestions
    ↓
Export to Markdown
    ↓
Publishing (approval-gated)
```

### Cost Efficiency

- Uses haiku model for topic analysis (cheap)
- Uses sonnet model for outline and article generation
- Allows section-level regeneration without regenerating entire article
- Staged workflow prevents unnecessary full-article regeneration

## Development Phases

- **Phase 1**: ✅ Project Scaffolding (done)
- **Phase 2**: 🔄 Article Wizard + Outline Generation (in progress)
- **Phase 3**: 📋 Full Article Draft + Section Regeneration
- **Phase 4**: 📊 Diagrams (Mermaid)
- **Phase 5**: 📤 Export (Medium-ready Markdown)
- **Phase 6**: ✅ Publishing Workflow (approval-gated)
- **Phase 7**: 💾 Knowledge Strategy

## Supported Domains

- Java & Spring Framework
- Security & Microservices
- Cloud Architecture (AWS)
- Generative AI & AI Agents
- System Design & Distributed Systems
- Design Patterns

## API Endpoints

### Health
- `GET /api/health` - Service health check

### Articles
- `POST /api/articles/` - Create article
- `GET /api/articles/{id}` - Get article
- `POST /api/articles/{id}/analyze` - Analyze topic
- `POST /api/articles/{id}/outline` - Generate outline
- `POST /api/articles/{id}/draft` - Generate draft (streaming)
- `POST /api/articles/{id}/sections/{section_id}/regenerate` - Regenerate section
- `POST /api/articles/{id}/publish` - Publish article (approval-gated)

## Configuration

All configuration is managed via `.env`. See `.env.example` for available options.

## Contributing

This is a controlled project. See CLAUDE.md for architecture and development guidelines.

## License

Internal use.
