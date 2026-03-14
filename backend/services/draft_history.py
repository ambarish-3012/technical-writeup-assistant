"""Draft history and versioning service."""
import json
import uuid
from datetime import datetime
from sqlalchemy.orm import Session
from backend.db.database import DraftVersionModel


class DraftHistoryService:
    """Manages article draft versions and history."""

    def __init__(self, db: Session):
        self.db = db

    def save_version(
        self,
        article_id: str,
        sections: list,
        version: int = 1
    ) -> str:
        """Save a draft version."""
        version_id = str(uuid.uuid4())

        draft_version = DraftVersionModel(
            id=version_id,
            article_id=article_id,
            version=version,
            sections=json.dumps(sections)
        )
        self.db.add(draft_version)
        self.db.commit()

        return version_id

    def get_version(self, article_id: str, version: int = None):
        """Get a specific draft version."""
        query = self.db.query(DraftVersionModel).filter(
            DraftVersionModel.article_id == article_id
        )

        if version:
            query = query.filter(DraftVersionModel.version == version)
        else:
            query = query.order_by(DraftVersionModel.version.desc())

        result = query.first()
        if result:
            return {
                "id": result.id,
                "version": result.version,
                "sections": json.loads(result.sections),
                "created_at": result.created_at
            }
        return None

    def get_all_versions(self, article_id: str):
        """Get all versions for an article."""
        versions = self.db.query(DraftVersionModel).filter(
            DraftVersionModel.article_id == article_id
        ).order_by(DraftVersionModel.version.desc()).all()

        return [
            {
                "id": v.id,
                "version": v.version,
                "created_at": v.created_at
            }
            for v in versions
        ]

    def restore_version(self, article_id: str, version_id: str):
        """Restore a previous version."""
        version = self.db.query(DraftVersionModel).filter(
            DraftVersionModel.id == version_id,
            DraftVersionModel.article_id == article_id
        ).first()

        if version:
            return json.loads(version.sections)
        return None

    def delete_version(self, article_id: str, version_id: str):
        """Delete a specific version."""
        self.db.query(DraftVersionModel).filter(
            DraftVersionModel.id == version_id,
            DraftVersionModel.article_id == article_id
        ).delete()
        self.db.commit()
