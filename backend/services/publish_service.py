"""Publishing service with multiple platform support."""
from abc import ABC, abstractmethod
from datetime import datetime
import json
import uuid


class Publisher(ABC):
    """Abstract base class for publishers."""

    @abstractmethod
    async def validate(self, article):
        """Validate article for publishing."""
        pass

    @abstractmethod
    async def publish(self, article, metadata):
        """Publish article to platform."""
        pass


class ManualExportPublisher(Publisher):
    """Manual export publisher (always available, no API key needed)."""

    async def validate(self, article):
        """Validate article for manual export."""
        issues = []

        if not article.get("title"):
            issues.append("Article title is required")

        sections = article.get("sections", [])
        if not sections or len(sections) < 2:
            issues.append("Article should have at least 2 sections")

        total_words = sum(
            len(s.get("content", "").split())
            for s in sections
        )
        if total_words < 500:
            issues.append(f"Article is too short ({total_words} words, minimum 500 recommended)")

        return {
            "is_valid": len(issues) == 0,
            "issues": issues,
            "platform": "manual",
            "notes": "Manual export only - download and publish to Medium manually"
        }

    async def publish(self, article, metadata):
        """Mark as manually exported."""
        return {
            "success": True,
            "platform": "manual",
            "status": "exported",
            "message": "Article exported successfully. Download the Markdown file and publish to your chosen platform.",
            "timestamp": datetime.utcnow().isoformat()
        }


class MediumPublisher(Publisher):
    """Medium API publisher (requires API key)."""

    def __init__(self, api_token: str | None = None):
        self.api_token = api_token

    async def validate(self, article):
        """Validate article for Medium publishing."""
        if not self.api_token:
            return {
                "is_valid": False,
                "issues": ["Medium API token not configured"],
                "platform": "medium",
                "notes": "Set MEDIUM_API_TOKEN environment variable to enable Medium publishing"
            }

        issues = []

        if not article.get("title"):
            issues.append("Article title is required")

        sections = article.get("sections", [])
        if not sections or len(sections) < 2:
            issues.append("Article should have at least 2 sections")

        return {
            "is_valid": len(issues) == 0,
            "issues": issues,
            "platform": "medium"
        }

    async def publish(self, article, metadata):
        """Publish to Medium (stub - requires actual Medium API implementation)."""
        if not self.api_token:
            return {
                "success": False,
                "platform": "medium",
                "error": "Medium API token not configured"
            }

        # Stub implementation - would integrate with Medium API
        return {
            "success": False,
            "platform": "medium",
            "error": "Medium API integration not yet implemented",
            "notes": "Use manual export for now, then publish via Medium.com interface"
        }


class PublishService:
    """Manages publishing workflow and approval."""

    def __init__(self, db=None):
        self.db = db
        self.publishers = {
            "manual": ManualExportPublisher(),
            "medium": MediumPublisher(),
        }

    def set_medium_token(self, token: str):
        """Set Medium API token."""
        self.publishers["medium"] = MediumPublisher(api_token=token)

    async def validate_for_publishing(self, article, platform: str = "manual") -> dict:
        """Validate article for publishing on a platform."""
        publisher = self.publishers.get(platform)
        if not publisher:
            return {
                "is_valid": False,
                "issues": [f"Unknown platform: {platform}"],
                "platform": platform
            }

        return await publisher.validate(article)

    async def publish(
        self,
        article_id: str,
        article_data: dict,
        platform: str = "manual",
        approved: bool = False
    ) -> dict:
        """Publish article (requires explicit approval)."""
        if not approved:
            return {
                "success": False,
                "error": "Publishing requires explicit approval. Set approved=true in request.",
                "article_id": article_id,
                "platform": platform
            }

        publisher = self.publishers.get(platform)
        if not publisher:
            return {
                "success": False,
                "error": f"Unknown platform: {platform}",
                "article_id": article_id
            }

        # Validate first
        validation = await publisher.validate(article_data)
        if not validation.get("is_valid"):
            return {
                "success": False,
                "error": "Article validation failed",
                "article_id": article_id,
                "platform": platform,
                "validation": validation
            }

        # Publish
        result = await publisher.publish(article_data, {
            "published_at": datetime.utcnow().isoformat(),
            "platform": platform
        })

        if result.get("success"):
            # Store publish metadata in database
            if self.db:
                self._store_publish_metadata(article_id, platform, result)

        return result

    def _store_publish_metadata(self, article_id: str, platform: str, result: dict):
        """Store publish metadata."""
        # This would be implemented with actual database persistence
        metadata = {
            "article_id": article_id,
            "platform": platform,
            "published_at": datetime.utcnow().isoformat(),
            "url": result.get("url"),
            "status": "published" if result.get("success") else "failed",
            "error": result.get("error")
        }
        # TODO: Save to PublishMetadataModel
        return metadata

    def get_available_platforms(self) -> list[str]:
        """Get list of available publishing platforms."""
        return list(self.publishers.keys())
