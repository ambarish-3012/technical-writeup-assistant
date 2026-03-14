# I Built an AI Technical Writing Assistant That Generates Architect-Level Articles for $0.15

## How a Local-First AI Pipeline Turns a Topic Into a 3000-Word Publication-Ready Article in Under 60 Seconds

---

I spend a significant portion of my week writing technical articles. Deep dives into system design, architectural patterns, distributed systems — the kind of content that requires not just knowledge, but structured thinking, real-world examples, and a voice that speaks to engineers who've seen production systems break at 3 AM.

The problem? A single 3000-word technical article takes 15-20 hours end to end. Research, outline, draft, refine, add diagrams, export. Multiply that by two articles a week, and writing becomes a full-time job.

So I built something. A local-first AI application that doesn't just "generate text" — it orchestrates a multi-stage writing pipeline that produces architect-level technical content. The kind you'd actually publish on Medium without embarrassment.

This is not a wrapper around ChatGPT. This is a **purpose-built writing system** with a persona, a knowledge strategy, cost-optimized model routing, and an approval-gated publishing workflow.

Here's how it works, what it cost to build, and why I think this pattern will change how technical teams produce content.

---

## What Makes This Different From "Just Asking Claude to Write an Article"

Let me be blunt. If you paste "write me an article about microservices" into any LLM, you'll get something. It'll be coherent, grammatically correct, and completely forgettable. Generic intros, surface-level analysis, no real architectural depth.

The Technical Write-up Assistant solves this through **four architectural decisions** that compound into dramatically better output:

### 1. A Persistent Persona (Not a One-Shot Prompt)

The system operates under a carefully crafted persona — a **Senior Software Architect with 15+ years of experience** across Java, Spring, distributed systems, cloud-native architectures, and generative AI. This persona is defined in an external prompt file (`persona_system.txt`) that shapes every interaction:

- Write with authority, not marketing language
- Focus on real tradeoffs and operational costs
- Include concrete examples from production systems
- Address both implementation details and architectural concerns
- Call out anti-patterns that real teams encounter

This isn't a suggestion to the model. It's a system-level instruction that persists across every section of every article. The result reads like it was written by someone who's actually debugged a distributed transaction failure at 2 AM — because the persona encodes that perspective.

### 2. Staged Generation (Outline First, Always)

The system enforces a strict workflow: **outline before draft, always**. This isn't optional. You cannot generate an article without first generating and reviewing an outline.

Why? Because the outline is where architectural thinking happens. The outline determines:
- Whether the article has a compelling hook or just a Wikipedia-style opening
- Whether the structure flows from context to concepts to tradeoffs to actionable advice
- Whether sections cover anti-patterns and real-world examples (not just theory)

The outline typically produces 8-12 sections with specific types: `hook`, `background`, `core_concepts`, `deep_technical`, `tradeoffs`, `antipatterns`, `real_world_examples`, `best_practices`, and `summary`. Each type carries implicit instructions about depth and tone.

### 3. Section-Level Regeneration (Not Full Rewrites)

Here's where most AI writing tools fail: they treat the article as a monolith. Want to improve one paragraph? Regenerate the entire 3000-word article and hope the other sections don't regress.

This system generates and regenerates **individual sections**. Each section is an independent unit with its own title, type, content, and order. Want to make the "Architecture" section more technical? Regenerate just that section. Want to soften the "Anti-patterns" section? Regenerate it with different guidance. The rest of the article stays untouched.

This is not a minor feature. This is what makes the tool actually usable for iterative refinement — the way real writers actually work.

### 4. Cost-Optimized Model Routing

Not every task needs the most expensive model. The system uses a **two-tier model strategy**:

| Task | Model | Why |
|------|-------|-----|
| Topic Analysis | Claude Haiku 4.5 | Fast, cheap — just extracting key points |
| Outline Generation | Claude Sonnet 4.6 | Structural thinking needs intelligence |
| Section Drafting | Claude Sonnet 4.6 | Quality writing demands the best model |
| Diagram Suggestions | Claude Sonnet 4.6 | Understanding article flow for diagrams |

The result: **a full 3000-word architect-level article costs approximately $0.10-0.20 in API calls**. That's not a typo. Fifteen cents for a publication-quality deep dive.

Compare that to hiring a technical writer ($500-2000 per article) or spending 15+ hours writing it yourself. The economics are transformative.

---

## System Design: How the Architecture Works

The application follows a **clean, modular three-layer architecture** designed around the principle that AI services, business logic, and user interface should never be tangled together.

```
┌───────────────────────────────────────────────────────────┐
│           Frontend — Next.js 14 + TypeScript              │
│   Real-time streaming UI • Interactive editing • Export   │
└──────────────────────────┬────────────────────────────────┘
                           │ HTTP + Server-Sent Events (SSE)
                           ▼
┌───────────────────────────────────────────────────────────┐
│           Backend — FastAPI + Python 3.11+                │
│   6 Route Modules • 7 Services • External Prompts        │
└──────────────┬──────────────────────────┬─────────────────┘
               │ SQLAlchemy ORM           │ Anthropic SDK
               ▼                          ▼
┌──────────────────────────┐  ┌─────────────────────────────┐
│  SQLite Database         │  │  Claude API                 │
│  Articles • Versions     │  │  Haiku (analysis)           │
│  Publish Metadata        │  │  Sonnet (generation)        │
└──────────────────────────┘  └─────────────────────────────┘
```

### Backend: The Service Layer

The backend is organized around **seven specialized services**, each with a single responsibility:

```
backend/services/
├── writer_engine.py      → Core AI orchestration (analyze, outline, draft, regenerate)
├── prompt_loader.py      → Loads external .txt prompts at runtime
├── knowledge_service.py  → 3-tier knowledge base management
├── diagram_service.py    → Mermaid diagram intelligence
├── export_service.py     → Medium-ready Markdown formatting + validation
├── publish_service.py    → Approval-gated publishing workflow
└── draft_history.py      → Article version tracking
```

Each service is injected with only what it needs. The `WriterEngine` gets the Anthropic client and prompt loader. The `DiagramService` gets the Anthropic client and diagram-specific prompts. No service knows about HTTP routes or database sessions — that's the route layer's job.

### The AI Pipeline in Detail

Here's the complete data flow from "I want to write about microservices" to a downloadable Medium-ready Markdown file:

```
User fills article form (title, topic, audience, style, depth)
    │
    ▼
POST /api/articles/ ─── Create article record in SQLite
    │
    ▼
POST /api/articles/{id}/analyze ─── Haiku extracts key points (cheap, fast)
    │
    ▼
POST /api/articles/{id}/outline ─── Sonnet generates 8-12 section outline
    │                                 ├─ Loads persona_system.txt
    │                                 ├─ Loads outline_generation.txt
    │                                 ├─ Injects local knowledge (if available)
    │                                 └─ Returns structured sections with types
    ▼
User reviews and approves outline
    │
    ▼
GET /api/articles/{id}/draft ─── Sonnet streams sections via SSE
    │                             ├─ For each section in outline:
    │                             │   ├─ Build section-specific prompt
    │                             │   ├─ Stream text chunks to frontend
    │                             │   └─ Persist completed section to DB
    │                             └─ Frontend shows real-time progress
    ▼
User reviews, edits, optionally regenerates sections
    │
    ▼
POST /api/diagrams/{id}/suggest ─── Sonnet generates 2-3 Mermaid diagrams
    │                                 ├─ Analyzes article content
    │                                 ├─ Selects diagram types (flow, architecture, sequence)
    │                                 └─ Returns interactive, editable Mermaid code
    ▼
GET /api/export/{id}/markdown ─── Formats + validates Medium-ready Markdown
    │                              ├─ Word count, section count
    │                              ├─ Mermaid diagrams as code blocks
    │                              └─ Downloadable .md file
    ▼
POST /api/publish/{id}/publish ─── Approval-gated publish (requires approved=true)
```

### Frontend: Real-Time Streaming

The frontend is where the system feels magical. When you generate a draft, you don't stare at a spinner for 45 seconds. Instead, you watch each section materialize in real-time through **Server-Sent Events (SSE)**.

```typescript
const eventSource = new EventSource(`${API_URL}/api/articles/${articleId}/draft`)

eventSource.onmessage = (event) => {
    const data = JSON.parse(event.data)

    if (data.type === 'section_chunk') {
        // Append text to current section — user sees it typing out
        appendToCurrentSection(data.content)
    }

    if (data.type === 'section_complete') {
        // Section finished — move progress to next section
        markSectionComplete(data.section)
    }

    if (data.type === 'draft_complete') {
        eventSource.close()
    }
}
```

The user experience feels like watching a skilled writer compose an article in real-time. Section by section, the article takes shape — and you can start reading and planning edits before the last section even finishes generating.

---

## Where AI Comes Into the Picture — In Detail

This isn't an application that "uses AI." This is an application where **AI is the core engine**, and every other component exists to make that engine produce better output. Let me explain exactly how.

### The Persona Layer: Teaching AI to Think Like an Architect

The most important file in this entire project is `backend/prompts/persona_system.txt`. It's the system prompt that transforms a general-purpose language model into a specialized technical writer.

Without the persona, Claude writes like a helpful assistant — accurate but generic. With the persona, Claude writes like a principal engineer explaining a system to a room of senior developers. The difference is stark:

**Without persona:** *"Microservices are a software architecture pattern where applications are built as a collection of small services."*

**With persona:** *"Every microservices migration I've watched fail shared the same opening act: a team that couldn't articulate their service boundaries drew lines around database tables instead of business capabilities, and spent the next eighteen months debugging a distributed monolith that was slower than the monolith it replaced."*

The persona isn't just a stylistic choice. It's an architectural decision that shapes the quality ceiling of every article the system produces.

### The Prompt Separation Principle

All AI instructions live in external `.txt` files, never embedded in Python code:

```
backend/prompts/
├── persona_system.txt      → Who the AI is (architect persona)
├── outline_generation.txt  → How to structure an article
├── section_writer.txt      → How to write individual sections
└── diagram_suggest.txt     → How to suggest meaningful diagrams
```

This separation is critical for three reasons:

1. **Iteration speed**: Change a prompt, reload the server, see results. No code changes, no redeployment.
2. **Non-engineer access**: A content strategist can refine prompts without touching Python.
3. **Testability**: You can A/B test different persona files to see which produces better articles.

### The Knowledge Injection System

The system implements a **3-tier knowledge strategy** that determines what context the AI uses when generating content:

**Tier 1 — Model Knowledge (Always Active)**
Claude's training data plus the persona prompt. This is the baseline that produces high-quality articles even with zero configuration.

**Tier 2 — Public Sources (Future Enhancement)**
Web search integration to ground articles in current information. Placeholder architecture is in place.

**Tier 3 — Local Knowledge Base (Optional, Powerful)**
Users can create a `/knowledge` directory with domain-specific Markdown files:

```
knowledge/
├── topics/          → Domain-specific technical docs
├── patterns/        → Architectural patterns your team uses
├── examples/        → Code examples and case studies
└── insights/        → Lessons learned, post-mortems
```

When generating an outline or draft, the system scans this directory, matches relevant files to the current topic, and **injects that knowledge directly into the generation prompt**. The AI doesn't copy from these files — it synthesizes the knowledge into its writing, producing articles that reflect your organization's specific experience and perspective.

### Diagram Intelligence

The diagram system doesn't just draw boxes and arrows. It analyzes the article content and suggests **diagrams that replace paragraphs of explanation**:

- **Flow diagrams** for decision processes and algorithms
- **Architecture diagrams** for system component relationships
- **Sequence diagrams** for interaction patterns
- **Data flow diagrams** for pipeline architectures

Each diagram is generated as Mermaid.js code, rendered interactively in the browser, and editable in real-time. Users can modify the diagram code directly and see the visual update instantly.

---

## Current Features

Here's what's built and working today:

**Article Creation Wizard**
- Rich form with title, topic (12 preset domains), audience level, writing style, depth
- Immediate article creation with unique ID tracking

**AI-Powered Outline Generation**
- 8-12 section outlines with typed sections (hook, deep_technical, antipatterns, etc.)
- Informed by persona and optional knowledge base
- Fully editable before draft generation

**Real-Time Streaming Draft Generation**
- Section-by-section generation with live text streaming
- Progress tracking per section
- Server-Sent Events for zero-latency UI updates

**Section-Level Regeneration**
- Regenerate any individual section without touching others
- Maintains article coherence across regenerations

**Mermaid Diagram Intelligence**
- AI-suggested diagrams based on article content
- Interactive rendering and editing
- Multiple diagram types (flow, architecture, sequence, etc.)

**Medium-Ready Markdown Export**
- Formatted export with proper headings, code blocks, and metadata
- Built-in validation (word count, structure checks)
- One-click download as `.md` file

**Approval-Gated Publishing**
- Explicit approval required before any publish action
- Validation checks before publishing
- Publishing history tracking

**3-Tier Knowledge System**
- Model knowledge (always available)
- Local knowledge base (optional, user-provided)
- Automatic topic-to-knowledge matching

---

## The Cost Breakdown

Let's talk numbers. Here's what it actually costs to generate a full article:

| Stage | Model | Tokens | Cost |
|-------|-------|--------|------|
| Topic Analysis | Haiku 4.5 | ~500 | ~$0.001 |
| Outline Generation | Sonnet 4.6 | ~2,000 | ~$0.02 |
| Draft (8-12 sections) | Sonnet 4.6 | ~12,000 | ~$0.08 |
| Diagram Suggestions | Sonnet 4.6 | ~3,000 | ~$0.03 |
| Section Regeneration (x2) | Sonnet 4.6 | ~3,000 | ~$0.02 |
| **Total** | | **~20,500** | **~$0.15** |

**Fifteen cents per article.** A technical writer charges $500-2000 for comparable content. Even if you generate 100 articles, you're looking at $15 in API costs.

The cost optimization isn't accidental. It's built into the architecture:
- **Haiku for analysis**: 10x cheaper than Sonnet, perfectly capable for bullet-point extraction
- **Section-level regeneration**: Rewrite 1,500 tokens instead of 12,000 when iterating
- **Streaming**: No wasted tokens on failed full-article generations
- **Outline-first**: Catch structural issues before spending tokens on a full draft

---

## Core Design Principles

These principles guided every architectural decision:

### 1. Outline Before Content, Always
The system enforces this at the API level. You literally cannot call the draft endpoint without an existing outline. This prevents the most common failure mode of AI writing: generating 3000 words of well-written content that doesn't say anything meaningful.

### 2. Prompts Are Not Code
Every AI instruction lives in a `.txt` file. The `PromptLoader` service reads these at runtime. This means a product manager can refine the writing style without a single line of Python changing.

### 3. Publishing Requires Explicit Approval
No article goes anywhere without a human clicking "approve." The publish endpoint checks for `approved=true` and rejects anything else. AI generates, humans decide.

### 4. Sections Are the Unit of Work
Not articles, not paragraphs — sections. Every operation (generate, regenerate, edit, export) operates at the section level. This makes the system both more efficient (less regeneration waste) and more usable (granular control).

### 5. Local-First, External-Minimal
The only external dependency is the Claude API. Everything else — database, prompts, knowledge base, export — runs locally. Your data never leaves your machine except as API calls to Anthropic.

### 6. Modular and Extensible
Adding a new export format? Create a new method in `ExportService`. New diagram type? Update `diagram_suggest.txt`. New AI model? Change one string in `WriterEngine`. The architecture is designed for extension without modification.

---

## Future Enhancements

The modular architecture makes these extensions straightforward:

**Tier 2 Knowledge — Web Search Integration**
Ground articles in current information by searching the web for recent developments, benchmarks, and case studies. The knowledge service already has the injection point ready.

**Cover Image Generation**
Integrate with image generation APIs (Ideogram, DALL-E) to produce article cover images that match the content theme.

**Direct Medium Publishing**
OAuth integration with Medium's API for one-click publishing directly from the application. The publishing service is already abstracted for multiple platform support.

**Multi-Platform Export**
Beyond Medium Markdown — generate LinkedIn posts, Twitter threads, Dev.to articles, and documentation pages from the same source content.

**Collaborative Editing**
Multiple reviewers providing feedback on sections, with tracked changes and suggestion mode.

**Content Analytics**
Track which article structures, topics, and styles perform best. Feed that data back into prompt optimization.

**Diagram-to-Image Export**
Convert Mermaid diagrams to PNG/SVG for platforms that don't support Mermaid code blocks natively.

---

## What This Means for AI Enthusiasts

If you're reading this as someone excited about AI applications, here's the takeaway that matters:

**The value isn't in calling an API. The value is in the orchestration.**

Anyone can call `claude.messages.create()`. The difference between a toy demo and a production tool is:
- A carefully crafted persona that shapes output quality
- A staged pipeline that catches problems early and cheaply
- Section-level granularity that makes iteration practical
- External prompt management that enables non-engineers to improve the system
- A knowledge injection system that makes the AI smarter about your domain
- Cost optimization that makes the economics viable at scale

This project is proof that **a well-architected AI application is more than the sum of its API calls**. The AI is the engine, but the architecture is what makes the engine useful.

The patterns here — persona-driven generation, staged pipelines, section-level operations, external prompt management, tiered knowledge strategies — these apply far beyond article generation. They apply to any AI application where quality, cost, and user control matter.

---

## Try It Yourself

The full source code is available on GitHub. Clone the repo, add your Anthropic API key, and you'll have a working article generator in 15 minutes.

```bash
# Backend
cd backend
python -m venv venv && pip install -r requirements.txt
uvicorn backend.main:app --reload

# Frontend (separate terminal)
cd frontend
npm install && npm run dev
```

Open `http://localhost:3000`, create an article, and watch the AI write.

---

**Tech Stack:** Python 3.11 + FastAPI | Next.js 14 + TypeScript + Tailwind | SQLite + SQLAlchemy | Anthropic Claude (Haiku + Sonnet) | Server-Sent Events | Mermaid.js

**Time to first article:** ~60 seconds

**Cost per article:** ~$0.15

**Lines of code:** ~3000 (backend + frontend)

---

*Built with the conviction that AI tools should be modular, local-first, and architect-controlled. Not the other way around.*
