"""Orchestrates the multi-step article generation workflow."""
import json
from backend.models.article import Article, ArticleStyle, ArticleDepth, AudienceLevel


class ArticleOrchestrator:
    """Manages the state and flow of article generation."""

    def __init__(self):
        self.current_state = {}

    def create_workflow(
        self,
        article_id: str,
        title: str,
        topic: str,
        audience: AudienceLevel,
        style: ArticleStyle,
        depth: ArticleDepth
    ):
        """Create a new workflow state."""
        self.current_state[article_id] = {
            "id": article_id,
            "title": title,
            "topic": topic,
            "audience": audience,
            "style": style,
            "depth": depth,
            "step": "created",  # created -> analyzed -> outlined -> drafted -> exported
            "outline": None,
            "draft": None,
            "diagrams": None,
        }
        return self.current_state[article_id]

    def update_workflow(self, article_id: str, updates: dict):
        """Update workflow state."""
        if article_id in self.current_state:
            self.current_state[article_id].update(updates)

    def get_workflow(self, article_id: str):
        """Get current workflow state."""
        return self.current_state.get(article_id)

    def advance_step(self, article_id: str, new_step: str):
        """Advance to the next step."""
        if article_id in self.current_state:
            self.current_state[article_id]["step"] = new_step

    def clear_workflow(self, article_id: str):
        """Clear workflow state."""
        if article_id in self.current_state:
            del self.current_state[article_id]
