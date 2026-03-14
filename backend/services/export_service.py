"""Export service for converting articles to Markdown."""
from datetime import datetime


class ExportService:
    """Handles article export to various formats."""

    def to_medium_markdown(
        self,
        title: str,
        subtitle: str | None,
        sections: list,
        diagrams: list | None = None,
        cover_image_url: str | None = None,
        topic: str = "",
        audience: str = ""
    ) -> str:
        """Convert article to Medium-ready Markdown format."""
        md_parts = []

        # Title and metadata
        md_parts.append(f"# {title}\n")
        if subtitle:
            md_parts.append(f"*{subtitle}*\n")

        # Add metadata as a comment
        md_parts.append(f"\n<!-- Article Details: Topic: {topic}, Audience: {audience} -->\n")

        # Add cover image if available
        if cover_image_url:
            md_parts.append(f"![Cover Image]({cover_image_url})\n")

        md_parts.append("")

        # Sections
        for i, section in enumerate(sections):
            section_title = section.get("title", f"Section {i+1}")
            section_content = section.get("content", "")

            # Section as h2
            md_parts.append(f"## {section_title}\n")
            md_parts.append(section_content)

            # Add diagram if exists and is associated with this section
            if diagrams and i < len(diagrams):
                diagram = diagrams[i]
                md_parts.append(f"\n```mermaid\n{diagram.get('mermaid', '')}\n```\n")
                if diagram.get("caption"):
                    md_parts.append(f"*{diagram.get('caption')}*\n")

            md_parts.append("")

        # Footer with export info
        md_parts.append(f"\n---\n")
        md_parts.append(f"*Exported at {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC*\n")

        return "\n".join(md_parts)

    def to_plain_text(
        self,
        title: str,
        sections: list
    ) -> str:
        """Convert article to plain text."""
        text_parts = [title, "=" * len(title), ""]

        for i, section in enumerate(sections):
            section_title = section.get("title", f"Section {i+1}")
            section_content = section.get("content", "")

            text_parts.append(section_title)
            text_parts.append("-" * len(section_title))
            text_parts.append(section_content)
            text_parts.append("")

        return "\n".join(text_parts)

    def validate_medium_format(self, markdown: str) -> dict:
        """Validate Markdown for Medium compatibility."""
        issues = []

        # Check for common issues
        if not markdown.startswith("#"):
            issues.append("Article should start with a main heading (#)")

        if len(markdown) < 500:
            issues.append("Article is too short (< 500 characters)")

        if markdown.count("##") < 2:
            issues.append("Article should have at least 2 sections (##)")

        # Check for problematic characters
        if "```python" in markdown or "```javascript" in markdown:
            issues.append("Code blocks might need syntax highlighting - ensure they're properly formatted")

        return {
            "is_valid": len(issues) == 0,
            "issues": issues,
            "word_count": len(markdown.split()),
            "character_count": len(markdown)
        }
