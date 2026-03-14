"""Knowledge grounding service with 3-tier strategy."""
import os
from pathlib import Path


class KnowledgeService:
    """Manages knowledge from Tier 1, 2, and 3 sources."""

    def __init__(self, knowledge_base_path: str = "knowledge"):
        self.kb_path = Path(knowledge_base_path)
        self.kb_path.mkdir(parents=True, exist_ok=True)

    # Tier 1: Model Knowledge
    # Already handled by the WriterEngine system prompt and persona

    # Tier 2: Public/Open Sources
    # Future implementation with web search tool use
    def get_tier2_sources(self, topic: str) -> list[str]:
        """
        Get recommended public sources for a topic.
        (Future: integrate web search or documentation APIs)
        """
        sources = {
            "java": ["docs.oracle.com/javase", "spring.io"],
            "spring": ["spring.io", "baeldung.com"],
            "aws": ["aws.amazon.com/documentation"],
            "kubernetes": ["kubernetes.io/docs"],
            "microservices": ["microservices.io"],
        }

        for keyword, urls in sources.items():
            if keyword.lower() in topic.lower():
                return urls

        return []

    # Tier 3: Local Knowledge Base
    def scan_knowledge_base(self) -> dict:
        """Scan the local knowledge base for available files."""
        knowledge_files = {
            "topics": [],
            "patterns": [],
            "examples": [],
            "insights": []
        }

        if not self.kb_path.exists():
            return knowledge_files

        # Scan subdirectories
        for category in knowledge_files.keys():
            category_path = self.kb_path / category
            if category_path.exists():
                files = list(category_path.glob("*.md")) + list(category_path.glob("*.txt"))
                knowledge_files[category] = [f.stem for f in files]

        return knowledge_files

    def get_knowledge_for_topic(self, topic: str) -> str:
        """Retrieve relevant knowledge files for a topic."""
        if not self.kb_path.exists():
            return ""

        relevant_knowledge = []

        # Search in topics folder
        topics_path = self.kb_path / "topics"
        if topics_path.exists():
            for file_path in topics_path.glob("*.md"):
                if topic.lower() in file_path.stem.lower():
                    try:
                        with open(file_path, "r", encoding="utf-8") as f:
                            relevant_knowledge.append(f"# {file_path.stem}\n{f.read()}")
                    except Exception as e:
                        print(f"Error reading {file_path}: {e}")

        # Search in patterns folder
        patterns_path = self.kb_path / "patterns"
        if patterns_path.exists():
            for file_path in patterns_path.glob("*.md"):
                try:
                    with open(file_path, "r", encoding="utf-8") as f:
                        content = f.read()
                        if topic.lower() in content.lower():
                            relevant_knowledge.append(f"## Pattern: {file_path.stem}\n{content}")
                except Exception as e:
                    print(f"Error reading {file_path}: {e}")

        return "\n\n".join(relevant_knowledge)

    def inject_knowledge_into_prompt(self, base_prompt: str, topic: str) -> str:
        """Inject local knowledge into a generation prompt."""
        knowledge = self.get_knowledge_for_topic(topic)

        if not knowledge:
            return base_prompt

        knowledge_section = f"""

## Local Knowledge Reference

{knowledge}

Use this knowledge to enhance and ground the article generation. Synthesis information from these sources rather than copying directly."""

        return base_prompt + knowledge_section

    def get_knowledge_status(self) -> dict:
        """Get status of knowledge base setup."""
        available_files = self.scan_knowledge_base()

        return {
            "kb_path": str(self.kb_path),
            "kb_exists": self.kb_path.exists(),
            "kb_accessible": self.kb_path.is_dir(),
            "available_files": available_files,
            "tier1_status": "Active (Persona system prompt)",
            "tier2_status": "Not yet implemented (web search future feature)",
            "tier3_status": "Active" if self.kb_path.exists() else "Inactive (no /knowledge folder)"
        }

    @staticmethod
    def initialize_knowledge_base(kb_path: str = "knowledge"):
        """Initialize the knowledge base folder structure."""
        kb = Path(kb_path)
        kb.mkdir(parents=True, exist_ok=True)

        # Create subdirectories
        for subdir in ["topics", "patterns", "examples", "insights"]:
            (kb / subdir).mkdir(exist_ok=True)

        # Create example files
        example_topic = kb / "topics" / "_EXAMPLE.md"
        if not example_topic.exists():
            example_topic.write_text("""# Example Topic

This is an example knowledge file. Add your domain expertise here.

## Key Concepts
- Concept 1
- Concept 2

## Real-world Applications
- Use case 1
- Use case 2
""")

        return str(kb)
