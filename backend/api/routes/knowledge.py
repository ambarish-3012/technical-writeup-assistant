"""Knowledge base management routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.db.database import get_db
from backend.services.knowledge_service import KnowledgeService

router = APIRouter(prefix="/api/knowledge", tags=["knowledge"])


@router.get("/status")
async def get_knowledge_status():
    """Get knowledge base status."""
    kb_service = KnowledgeService()
    return kb_service.get_knowledge_status()


@router.get("/available-files")
async def get_available_knowledge_files():
    """Get list of available knowledge files."""
    kb_service = KnowledgeService()
    files = kb_service.scan_knowledge_base()

    return {
        "knowledge_files": files,
        "total_files": sum(len(v) for v in files.values()),
        "categories": list(files.keys())
    }


@router.get("/initialize")
async def initialize_knowledge_base():
    """Initialize the knowledge base folder structure."""
    kb_path = KnowledgeService.initialize_knowledge_base()
    return {
        "message": "Knowledge base initialized",
        "path": kb_path,
        "next_steps": [
            "Add topic files to knowledge/topics/",
            "Add pattern files to knowledge/patterns/",
            "Add example code to knowledge/examples/",
            "Add insights to knowledge/insights/",
            "Restart the service to load changes"
        ]
    }


@router.get("/strategy")
async def get_knowledge_strategy():
    """Get information about the knowledge strategy."""
    return {
        "knowledge_strategy": {
            "tier1": {
                "name": "Model Knowledge",
                "description": "Built-in Claude knowledge and the senior architect persona",
                "status": "Always active",
                "requires_setup": False
            },
            "tier2": {
                "name": "Public/Open Sources",
                "description": "Integration with official documentation and engineering blogs",
                "status": "Not yet implemented",
                "requires_setup": False,
                "note": "Future feature: web search tool use for official docs"
            },
            "tier3": {
                "name": "Local Knowledge Base",
                "description": "User-provided knowledge in /knowledge folder",
                "status": "Ready to use",
                "requires_setup": True,
                "setup_command": "Call /api/knowledge/initialize to create folder structure",
                "how_to_use": [
                    "Create knowledge/topics/ folder with .md files about your domain",
                    "Create knowledge/patterns/ folder with architectural patterns",
                    "Create knowledge/examples/ folder with code examples",
                    "Create knowledge/insights/ folder with personal insights",
                    "The system will automatically inject relevant knowledge into generation prompts"
                ]
            }
        },
        "principles": [
            "Always prefer model knowledge as baseline",
            "Synthesize knowledge rather than copying text directly",
            "Avoid hallucinated framework details",
            "Focus on architectural insights over transient trends",
            "Trust public sources for technical grounding"
        ]
    }
