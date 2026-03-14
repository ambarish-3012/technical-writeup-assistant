"""Diagram intelligence service using Claude."""
import json
from backend.services.prompt_loader import PromptLoader


class DiagramService:
    """Generates Mermaid diagram suggestions from article content."""

    def __init__(self, client):
        self.client = client
        self.prompt_loader = PromptLoader()
        self.model = "claude-sonnet-4-6"

    def suggest_diagrams(
        self,
        title: str,
        topic: str,
        sections: list
    ) -> list:
        """Suggest diagrams for an article based on content."""
        diagram_prompt = self.prompt_loader.load_diagram_prompt()

        # Prepare section summaries
        sections_text = "\n\n".join([
            f"**{s.get('title', 'Untitled')}** ({s.get('type', 'section')})\n{s.get('content', '')[:500]}"
            for s in sections[:5]  # Limit to first 5 sections to stay within token limits
        ])

        user_message = f"""Article Title: {title}
Topic: {topic}

Article Sections:
{sections_text}

{diagram_prompt}

Return the diagrams as a JSON array with this structure:
[
  {{
    "title": "Diagram Title",
    "type": "architecture|sequence|flow|component|deployment|data_flow|agent_workflow",
    "purpose": "What this diagram shows",
    "mermaid": "actual mermaid code here",
    "caption": "Caption for the article"
  }}
]"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=3000,
            messages=[
                {"role": "user", "content": user_message}
            ]
        )

        try:
            text = response.content[0].text

            # Extract JSON from response
            if "```json" in text:
                json_str = text.split("```json")[1].split("```")[0]
            elif "[" in text:
                start = text.find("[")
                end = text.rfind("]") + 1
                json_str = text[start:end]
            else:
                json_str = "[]"

            diagrams = json.loads(json_str)
            return diagrams if isinstance(diagrams, list) else []

        except json.JSONDecodeError:
            # Return a default diagram suggestion if parsing fails
            return [
                {
                    "title": "System Architecture Overview",
                    "type": "architecture",
                    "purpose": "Shows the main components and their relationships",
                    "mermaid": "graph LR\n  A[Component A] --> B[Component B]\n  B --> C[Component C]",
                    "caption": "System architecture overview"
                }
            ]

    def generate_mermaid_diagram(
        self,
        diagram_type: str,
        title: str,
        description: str
    ) -> str:
        """Generate a Mermaid diagram for a specific topic."""
        prompt = f"""Generate a {diagram_type} diagram in Mermaid syntax for:

Title: {title}
Description: {description}

Requirements:
1. Return ONLY the Mermaid code, no markdown, no explanation
2. Make it clear and readable
3. Use appropriate styling for the diagram type

Return only the Mermaid code:"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=1000,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        mermaid_code = response.content[0].text.strip()
        # Clean up if it's wrapped in markdown
        if mermaid_code.startswith("```"):
            mermaid_code = mermaid_code.replace("```mermaid", "").replace("```", "").strip()

        return mermaid_code
