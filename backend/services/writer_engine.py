"""Core writing engine using Claude AI."""
import os
import json
from anthropic import Anthropic
from backend.services.prompt_loader import PromptLoader
from backend.services.knowledge_service import KnowledgeService
from backend.models.article import SectionType


class WriterEngine:
    """Orchestrates article generation using Claude."""

    def __init__(self):
        self.client = Anthropic()
        self.prompt_loader = PromptLoader()
        self.knowledge_service = KnowledgeService()
        self.model = "claude-sonnet-4-6"
        self.cheap_model = "claude-haiku-4-5-20251001"

    async def analyze_topic(self, topic: str, audience: str) -> dict:
        """Analyze a topic and return key points and outline suggestions (cheap call)."""
        prompt = f"""Analyze this technical topic and provide key points for an article aimed at {audience} engineers.

Topic: {topic}

Provide:
1. 3-5 key technical points to cover
2. 5-7 suggested outline sections
3. Common misconceptions to address

Format as JSON."""

        response = self.client.messages.create(
            model=self.cheap_model,
            max_tokens=500,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        try:
            text = response.content[0].text
            # Try to extract JSON from the response
            if "```json" in text:
                json_str = text.split("```json")[1].split("```")[0]
                return json.loads(json_str)
            elif "{" in text:
                # Find the JSON object
                start = text.find("{")
                end = text.rfind("}") + 1
                return json.loads(text[start:end])
            else:
                return {"key_points": [], "suggested_outline_points": []}
        except json.JSONDecodeError:
            return {"key_points": [], "suggested_outline_points": []}

    async def generate_outline(
        self,
        topic: str,
        title: str,
        audience: str,
        style: str,
        depth: str
    ) -> dict:
        """Generate an article outline."""
        system_prompt = self.prompt_loader.load_system_prompt()
        outline_prompt = self.prompt_loader.load_outline_prompt()

        # Inject local knowledge if available (Tier 3)
        outline_prompt = self.knowledge_service.inject_knowledge_into_prompt(
            outline_prompt,
            topic
        )

        user_message = f"""Generate an outline for this article:

Title: {title}
Topic: {topic}
Audience: {audience}
Style: {style}
Depth: {depth}

{outline_prompt}"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=2000,
            system=system_prompt,
            messages=[
                {"role": "user", "content": user_message}
            ]
        )

        outline_text = response.content[0].text

        # Parse the outline into structured format
        sections = self._parse_outline_sections(outline_text)

        return {
            "title": title,
            "sections": sections,
            "raw": outline_text
        }

    async def generate_draft(
        self,
        topic: str,
        title: str,
        audience: str,
        style: str,
        depth: str,
        outline_json: str = "{}"
    ):
        """Generate a full article draft section by section (streaming)."""
        system_prompt = self.prompt_loader.load_system_prompt()
        section_prompt = self.prompt_loader.load_section_prompt()

        outline = json.loads(outline_json) if outline_json else {}
        sections = outline.get("sections", [])

        # If no sections in outline, create a default structure
        if not sections:
            sections = [
                {"title": "Introduction", "type": "hook", "description": ""},
                {"title": "Main Content", "type": "core_concepts", "description": ""},
                {"title": "Conclusion", "type": "summary", "description": ""},
            ]

        for i, section in enumerate(sections):
            section_title = section.get("title", f"Section {i+1}")
            section_type = section.get("type", "core_concepts")

            user_message = f"""Write section "{section_title}" for this article:

Title: {title}
Topic: {topic}
Audience: {audience}
Style: {style}
Depth: {depth}
Section Type: {section_type}

Current section to write: {section_title}
Section description: {section.get('description', '')}

{section_prompt}"""

            # Stream response
            section_content = ""
            try:
                with self.client.messages.stream(
                    model=self.model,
                    max_tokens=1500,
                    system=system_prompt,
                    messages=[
                        {"role": "user", "content": user_message}
                    ]
                ) as stream:
                    for text in stream.text_stream:
                        section_content += text
                        yield {
                            "type": "section_chunk",
                            "section_index": i,
                            "section_title": section_title,
                            "content": text
                        }
            except Exception as e:
                print(f"Error generating section {i}: {e}")
                section_content = f"[Error generating section: {str(e)}]"

            yield {
                "type": "section_complete",
                "section_index": i,
                "section_title": section_title,
                "section_type": section_type,
                "full_content": section_content
            }

        yield {"type": "draft_complete"}

    def _parse_outline_sections(self, outline_text: str) -> list[dict]:
        """Parse outline text into structured sections."""
        # Simple parsing - split by numbered items and extract titles
        sections = []
        lines = outline_text.split("\n")

        for line in lines:
            line = line.strip()
            if not line:
                continue

            # Look for numbered items or headers
            if line[0].isdigit() and "." in line:
                # Numbered item like "1. Hook"
                parts = line.split(".", 1)
                if len(parts) > 1:
                    title = parts[1].strip()
                    # Remove markdown/formatting
                    title = title.replace("**", "").replace("_", "")

                    # Try to match section type
                    section_type = self._infer_section_type(title)
                    sections.append({
                        "title": title,
                        "type": section_type,
                        "description": "",
                        "order": len(sections)
                    })
            elif line.startswith("#"):
                # Markdown header
                title = line.lstrip("#").strip()
                section_type = self._infer_section_type(title)
                sections.append({
                    "title": title,
                    "type": section_type,
                    "description": "",
                    "order": len(sections)
                })

        return sections

    def _infer_section_type(self, title: str) -> str:
        """Infer section type from title."""
        title_lower = title.lower()

        type_mapping = {
            "hook": SectionType.HOOK,
            "background": SectionType.BACKGROUND,
            "concept": SectionType.CORE_CONCEPTS,
            "technical": SectionType.DEEP_TECHNICAL,
            "architecture": SectionType.ARCHITECTURE,
            "trade": SectionType.TRADEOFFS,
            "anti": SectionType.ANTIPATTERNS,
            "example": SectionType.REAL_WORLD_EXAMPLES,
            "best": SectionType.BEST_PRACTICES,
            "summary": SectionType.SUMMARY,
            "further": SectionType.FURTHER_READING,
        }

        for key, value in type_mapping.items():
            if key in title_lower:
                return value.value

        return SectionType.CORE_CONCEPTS.value

    async def regenerate_section(
        self,
        section_title: str,
        section_type: str,
        context: dict
    ) -> str:
        """Regenerate a specific section."""
        system_prompt = self.prompt_loader.load_system_prompt()
        section_prompt = self.prompt_loader.load_section_prompt()

        user_message = f"""Regenerate section "{section_title}" with fresh perspective.

Topic: {context.get('topic', '')}
Title: {context.get('title', '')}
Audience: {context.get('audience', '')}
Section type: {section_type}

{section_prompt}"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=1500,
            system=system_prompt,
            messages=[
                {"role": "user", "content": user_message}
            ]
        )

        return response.content[0].text
