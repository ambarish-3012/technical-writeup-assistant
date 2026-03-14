"""SQLAlchemy database setup and models."""
import os
from sqlalchemy import create_engine, Column, String, Text, DateTime, Boolean, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import json

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./writeup_assistant.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
    echo=os.getenv("DEBUG", "false").lower() == "true"
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class ArticleModel(Base):
    """SQLAlchemy model for articles."""
    __tablename__ = "articles"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True)
    subtitle = Column(String, nullable=True)
    topic = Column(String, index=True)
    audience = Column(String)
    style = Column(String)
    depth = Column(String)
    user_notes = Column(Text, nullable=True)

    outline = Column(Text, nullable=True)  # JSON string
    draft = Column(Text, nullable=True)  # JSON string
    sections = Column(Text)  # JSON string

    cover_image_url = Column(String, nullable=True)
    diagrams = Column(Text)  # JSON string

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    published_at = Column(DateTime, nullable=True)
    published_platform = Column(String, nullable=True)
    published_url = Column(String, nullable=True)


class DraftVersionModel(Base):
    """SQLAlchemy model for draft version history."""
    __tablename__ = "draft_versions"

    id = Column(String, primary_key=True, index=True)
    article_id = Column(String, index=True)
    version = Column(Integer)
    sections = Column(Text)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class PublishMetadataModel(Base):
    """SQLAlchemy model for publish metadata."""
    __tablename__ = "publish_metadata"

    id = Column(String, primary_key=True, index=True)
    article_id = Column(String, index=True)
    platform = Column(String)
    published_at = Column(DateTime, default=datetime.utcnow)
    url = Column(String, nullable=True)
    status = Column(String)  # 'pending', 'published', 'failed'
    error = Column(Text, nullable=True)


def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)


def get_db():
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
