"""Pydantic models for articles, outlines, sections, and drafts."""
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class AudienceLevel(str, Enum):
    """Article audience levels."""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"


class ArticleStyle(str, Enum):
    """Article writing styles."""
    TUTORIAL = "tutorial"
    DEEP_DIVE = "deep_dive"
    ARCHITECTURAL = "architectural"
    OPINION = "opinion"
    COMPARATIVE = "comparative"


class ArticleDepth(str, Enum):
    """Article depth levels."""
    BRIEF = "brief"
    MEDIUM = "medium"
    COMPREHENSIVE = "comprehensive"


class SectionType(str, Enum):
    """Types of article sections."""
    HOOK = "hook"
    BACKGROUND = "background"
    CORE_CONCEPTS = "core_concepts"
    DEEP_TECHNICAL = "deep_technical"
    ARCHITECTURE = "architecture"
    TRADEOFFS = "tradeoffs"
    ANTIPATTERNS = "antipatterns"
    REAL_WORLD_EXAMPLES = "real_world_examples"
    BEST_PRACTICES = "best_practices"
    SUMMARY = "summary"
    FURTHER_READING = "further_reading"


class Section(BaseModel):
    """A single section of an article."""
    id: Optional[str] = None
    title: str
    type: SectionType
    content: str
    order: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class SectionResponse(Section):
    """Section model with ID for API responses."""
    id: str


class Outline(BaseModel):
    """Article outline with sections."""
    id: Optional[str] = None
    title: str
    sections: List[Section]
    created_at: Optional[datetime] = None
    approved: bool = False


class OutlineResponse(Outline):
    """Outline model with ID for API responses."""
    id: str


class Draft(BaseModel):
    """Full article draft."""
    id: Optional[str] = None
    outline_id: str
    sections: List[Section]
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class Article(BaseModel):
    """Complete article with metadata."""
    id: Optional[str] = None
    title: str
    subtitle: Optional[str] = None
    topic: str
    audience: AudienceLevel
    style: ArticleStyle
    depth: ArticleDepth
    user_notes: Optional[str] = None

    outline: Optional[Outline] = None
    draft: Optional[Draft] = None
    sections: List[Section] = []

    cover_image_url: Optional[str] = None
    diagrams: List[str] = []  # Mermaid specs or image URLs

    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    published_platform: Optional[str] = None
    published_url: Optional[str] = None


class ArticleResponse(Article):
    """Article model with ID for API responses."""
    id: str


class ArticleRequest(BaseModel):
    """Request model for creating a new article."""
    title: str
    topic: str
    audience: AudienceLevel
    style: ArticleStyle
    depth: ArticleDepth
    user_notes: Optional[str] = None


class TopicAnalysisResponse(BaseModel):
    """Response from topic analysis."""
    topic: str
    key_points: List[str]
    suggested_outline_points: List[str]


class PublishRequest(BaseModel):
    """Request to publish an article."""
    article_id: str
    platform: str = "manual"  # 'manual', 'medium', 'dev.to'
    approved: bool = False


class PublishResponse(BaseModel):
    """Response from publishing."""
    success: bool
    article_id: str
    platform: str
    url: Optional[str] = None
    error: Optional[str] = None
