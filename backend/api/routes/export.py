"""Export-related routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session
import json
import io
from datetime import datetime

from backend.db.database import get_db, ArticleModel
from backend.services.export_service import ExportService

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get("/{article_id}/markdown")
async def export_markdown(article_id: str, db: Session = Depends(get_db)):
    """Export article as Markdown."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Parse sections and diagrams
    sections = json.loads(article_model.sections) if article_model.sections else []
    diagrams = json.loads(article_model.diagrams) if article_model.diagrams else []

    export_service = ExportService()
    markdown = export_service.to_medium_markdown(
        title=article_model.title,
        subtitle=article_model.subtitle,
        sections=sections,
        diagrams=diagrams if diagrams else None,
        cover_image_url=article_model.cover_image_url,
        topic=article_model.topic,
        audience=article_model.audience
    )

    # Validate format
    validation = export_service.validate_medium_format(markdown)

    return {
        "markdown": markdown,
        "validation": validation,
        "filename": f"{article_model.title.replace(' ', '_')}.md"
    }


@router.post("/{article_id}/download/markdown")
async def download_markdown(article_id: str, db: Session = Depends(get_db)):
    """Download article as Markdown file."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Parse sections and diagrams
    sections = json.loads(article_model.sections) if article_model.sections else []
    diagrams = json.loads(article_model.diagrams) if article_model.diagrams else []

    export_service = ExportService()
    markdown = export_service.to_medium_markdown(
        title=article_model.title,
        subtitle=article_model.subtitle,
        sections=sections,
        diagrams=diagrams if diagrams else None,
        cover_image_url=article_model.cover_image_url,
        topic=article_model.topic,
        audience=article_model.audience
    )

    filename = f"{article_model.title.replace(' ', '_').replace('/', '_')}.md"

    def iterfile():
        yield markdown

    return StreamingResponse(
        iterfile(),
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.get("/{article_id}/validate")
async def validate_export(article_id: str, db: Session = Depends(get_db)):
    """Validate article export format."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    sections = json.loads(article_model.sections) if article_model.sections else []
    diagrams = json.loads(article_model.diagrams) if article_model.diagrams else []

    export_service = ExportService()
    markdown = export_service.to_medium_markdown(
        title=article_model.title,
        subtitle=article_model.subtitle,
        sections=sections,
        diagrams=diagrams if diagrams else None,
        cover_image_url=article_model.cover_image_url,
        topic=article_model.topic,
        audience=article_model.audience
    )

    validation = export_service.validate_medium_format(markdown)

    return {
        "article_id": article_id,
        "ready_for_publishing": validation["is_valid"],
        "validation": validation,
        "ready_for_export": len(sections) > 0
    }
