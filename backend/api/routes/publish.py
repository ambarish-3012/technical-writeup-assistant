"""Publishing-related routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import json
from datetime import datetime

from backend.db.database import get_db, ArticleModel, PublishMetadataModel
from backend.services.publish_service import PublishService
from backend.models.article import PublishRequest, PublishResponse

router = APIRouter(prefix="/api/publish", tags=["publish"])


@router.get("/platforms")
async def get_available_platforms():
    """Get list of available publishing platforms."""
    publish_service = PublishService()
    return {
        "platforms": publish_service.get_available_platforms(),
        "note": "Only 'manual' requires no API key. Others require environment variable configuration."
    }


@router.post("/{article_id}/validate")
async def validate_for_publishing(
    article_id: str,
    platform: str = "manual",
    db: Session = Depends(get_db)
):
    """Validate article for publishing."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Prepare article data
    sections = json.loads(article_model.sections) if article_model.sections else []
    article_data = {
        "id": article_model.id,
        "title": article_model.title,
        "topic": article_model.topic,
        "sections": sections,
        "audience": article_model.audience,
        "style": article_model.style,
        "depth": article_model.depth
    }

    # Validate
    publish_service = PublishService()
    validation = await publish_service.validate_for_publishing(article_data, platform)

    return {
        "article_id": article_id,
        "platform": platform,
        "validation": validation
    }


@router.post("/{article_id}/publish", response_model=PublishResponse)
async def publish_article(
    article_id: str,
    request: PublishRequest,
    db: Session = Depends(get_db)
):
    """Publish an article (approval-gated)."""
    article_model = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not article_model:
        raise HTTPException(status_code=404, detail="Article not found")

    # Check for explicit approval
    if not request.approved:
        raise HTTPException(
            status_code=400,
            detail="Publishing requires explicit approval. Set approved=true in request."
        )

    # Prepare article data
    sections = json.loads(article_model.sections) if article_model.sections else []
    article_data = {
        "id": article_model.id,
        "title": article_model.title,
        "topic": article_model.topic,
        "sections": sections,
        "audience": article_model.audience,
        "style": article_model.style,
        "depth": article_model.depth
    }

    # Publish
    publish_service = PublishService(db=db)
    result = await publish_service.publish(
        article_id=article_id,
        article_data=article_data,
        platform=request.platform,
        approved=request.approved
    )

    # Update article model
    article_model.published_platform = request.platform
    article_model.published_at = datetime.utcnow()

    if result.get("success"):
        article_model.published_url = result.get("url")

    db.commit()

    # Store metadata
    metadata = PublishMetadataModel(
        id=article_id + "_" + request.platform,
        article_id=article_id,
        platform=request.platform,
        url=result.get("url"),
        status="published" if result.get("success") else "failed",
        error=result.get("error")
    )
    db.add(metadata)
    db.commit()

    return PublishResponse(
        success=result.get("success", False),
        article_id=article_id,
        platform=request.platform,
        url=result.get("url"),
        error=result.get("error")
    )


@router.get("/{article_id}/history")
async def get_publish_history(article_id: str, db: Session = Depends(get_db)):
    """Get publishing history for an article."""
    history = db.query(PublishMetadataModel).filter(
        PublishMetadataModel.article_id == article_id
    ).order_by(PublishMetadataModel.published_at.desc()).all()

    return {
        "article_id": article_id,
        "publish_history": [
            {
                "platform": h.platform,
                "published_at": h.published_at.isoformat(),
                "status": h.status,
                "url": h.url,
                "error": h.error
            }
            for h in history
        ]
    }
