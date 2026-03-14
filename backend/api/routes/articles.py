"""Article-related routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import uuid
import json
from datetime import datetime

from backend.models.article import (
    Article, ArticleRequest, ArticleResponse,
    Outline, OutlineResponse, Section, SectionResponse,
    TopicAnalysisResponse, PublishRequest, PublishResponse, AudienceLevel, ArticleStyle, ArticleDepth
)
from backend.db.database import get_db, ArticleModel
from backend.services.writer_engine import WriterEngine

router = APIRouter(prefix="/api/articles", tags=["articles"])
writer_engine = WriterEngine()


@router.post("/", response_model=ArticleResponse, status_code=status.HTTP_201_CREATED)
async def create_article(
    request: ArticleRequest,
    db: Session = Depends(get_db)
):
    """Create a new article."""
    article_id = str(uuid.uuid4())

    article_model = ArticleModel(
        id=article_id,
        title=request.title,
        topic=request.topic,
        audience=request.audience,
        style=request.style,
        depth=request.depth,
        user_notes=request.user_notes,
        sections="[]"
    )
    db.add(article_model)
    db.commit()
    db.refresh(article_model)

    return ArticleResponse(
        id=article_model.id,
        title=article_model.title,
        topic=article_model.topic,
        audience=article_model.audience,
        style=article_model.style,
        depth=article_model.depth,
        user_notes=article_model.user_notes,
        created_at=article_model.created_at
    )


@router.get("/{article_id}", response_model=ArticleResponse)
async def get_article(article_id: str, db: Session = Depends(get_db)):
    """Get an article by ID."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Parse sections from JSON
    sections = []
    if article_model.sections:
        try:
            sections_data = json.loads(article_model.sections)
            sections = [
                Section(
                    id=s.get("id"),
                    title=s.get("title", ""),
                    type=s.get("type", "core_concepts"),
                    content=s.get("content", ""),
                    order=s.get("order", 0)
                )
                for s in sections_data
            ]
        except (json.JSONDecodeError, TypeError):
            sections = []

    return ArticleResponse(
        id=article_model.id,
        title=article_model.title,
        topic=article_model.topic,
        audience=article_model.audience,
        style=article_model.style,
        depth=article_model.depth,
        user_notes=article_model.user_notes,
        sections=sections,
        created_at=article_model.created_at,
        updated_at=article_model.updated_at,
        published_at=article_model.published_at,
        published_platform=article_model.published_platform,
        published_url=article_model.published_url
    )


@router.post("/{article_id}/analyze")
async def analyze_topic(article_id: str, db: Session = Depends(get_db)):
    """Analyze the topic for an article."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    analysis = await writer_engine.analyze_topic(
        topic=article_model.topic,
        audience=article_model.audience
    )
    return analysis


@router.post("/{article_id}/outline")
async def generate_outline(article_id: str, db: Session = Depends(get_db)):
    """Generate an outline for an article."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    outline = await writer_engine.generate_outline(
        topic=article_model.topic,
        title=article_model.title,
        audience=article_model.audience,
        style=article_model.style,
        depth=article_model.depth
    )

    # Store outline as JSON
    import json
    article_model.outline = json.dumps(outline)
    article_model.updated_at = datetime.utcnow()
    db.commit()

    return outline


@router.api_route("/{article_id}/draft", methods=["GET", "POST"])
async def generate_draft(article_id: str, db: Session = Depends(get_db)):
    """Generate a full article draft with streaming."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    async def stream_draft():
        """Stream the draft generation."""
        sections = []
        current_section = None

        try:
            async for event in writer_engine.generate_draft(
                topic=article_model.topic,
                title=article_model.title,
                audience=article_model.audience,
                style=article_model.style,
                depth=article_model.depth,
                outline_json=article_model.outline or "{}"
            ):
                if event.get("type") == "section_complete":
                    # Save completed section
                    current_section = {
                        "id": str(uuid.uuid4()),
                        "title": event.get("section_title"),
                        "type": event.get("section_type", "core_concepts"),
                        "content": event.get("full_content", ""),
                        "order": event.get("section_index", 0)
                    }
                    sections.append(current_section)

                # Send event to client
                yield f"data: {json.dumps(event)}\n\n"

            # Save draft to database when complete
            if sections:
                article_model.sections = json.dumps(sections)
                article_model.draft = json.dumps({
                    "sections": sections,
                    "generated_at": datetime.utcnow().isoformat()
                })
                article_model.updated_at = datetime.utcnow()
                db.commit()
        except Exception as e:
            print(f"Error in stream_draft: {e}")
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(stream_draft(), media_type="text/event-stream")


@router.post("/{article_id}/sections/{section_id}/regenerate")
async def regenerate_section(
    article_id: str,
    section_id: str,
    db: Session = Depends(get_db)
):
    """Regenerate a specific section."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Parse existing sections
    sections = json.loads(article_model.sections) if article_model.sections else []

    # Find the section to regenerate
    target_section = None
    section_index = -1
    for i, s in enumerate(sections):
        if s.get("id") == section_id:
            target_section = s
            section_index = i
            break

    if not target_section:
        raise HTTPException(status_code=404, detail="Section not found")

    # Regenerate the section
    new_content = await writer_engine.regenerate_section(
        section_title=target_section.get("title", ""),
        section_type=target_section.get("type", "core_concepts"),
        context={
            "topic": article_model.topic,
            "title": article_model.title,
            "audience": article_model.audience
        }
    )

    # Update the section
    sections[section_index]["content"] = new_content
    article_model.sections = json.dumps(sections)
    article_model.updated_at = datetime.utcnow()
    db.commit()

    return {
        "section_id": section_id,
        "content": new_content,
        "updated_at": datetime.utcnow().isoformat()
    }


@router.post("/{article_id}/publish", response_model=PublishResponse)
async def publish_article(
    article_id: str,
    request: PublishRequest,
    db: Session = Depends(get_db)
):
    """Publish an article (with approval gate)."""
    if not request.approved:
        raise HTTPException(
            status_code=400,
            detail="Publishing requires explicit approval. Set approved=true"
        )

    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # This will be implemented in Phase 6
    return PublishResponse(
        success=False,
        article_id=article_id,
        platform=request.platform,
        error="Publishing not yet implemented"
    )
