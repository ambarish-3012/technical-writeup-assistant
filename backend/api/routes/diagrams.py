"""Diagram-related routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json

from backend.db.database import get_db, ArticleModel
from backend.services.diagram_service import DiagramService
from anthropic import Anthropic

router = APIRouter(prefix="/api/diagrams", tags=["diagrams"])


@router.post("/{article_id}/suggest")
async def suggest_diagrams(article_id: str, db: Session = Depends(get_db)):
    """Suggest diagrams for an article."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Parse sections
    sections = json.loads(article_model.sections) if article_model.sections else []

    if not sections:
        return {
            "diagrams": [],
            "message": "No content available for diagram suggestions. Generate article draft first."
        }

    # Generate diagram suggestions
    client = Anthropic()
    diagram_service = DiagramService(client)

    diagrams = diagram_service.suggest_diagrams(
        title=article_model.title,
        topic=article_model.topic,
        sections=sections
    )

    # Store diagrams in article
    article_model.diagrams = json.dumps(diagrams)
    db.commit()

    return {
        "diagrams": diagrams,
        "count": len(diagrams)
    }


@router.post("/{article_id}/generate")
async def generate_custom_diagram(
    article_id: str,
    diagram_type: str,
    title: str,
    description: str,
    db: Session = Depends(get_db)
):
    """Generate a custom diagram."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    client = Anthropic()
    diagram_service = DiagramService(client)

    try:
        mermaid_code = diagram_service.generate_mermaid_diagram(
            diagram_type=diagram_type,
            title=title,
            description=description
        )

        return {
            "type": diagram_type,
            "title": title,
            "mermaid": mermaid_code
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
