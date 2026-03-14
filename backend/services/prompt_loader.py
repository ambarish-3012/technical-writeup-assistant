"""Load and manage prompts from external .txt files."""
import os
from pathlib import Path


class PromptLoader:
    """Loads prompts from the prompts/ directory."""

    def __init__(self, prompts_dir: str = "backend/prompts"):
        self.prompts_dir = Path(prompts_dir)
        if not self.prompts_dir.exists():
            self.prompts_dir.mkdir(parents=True, exist_ok=True)

    def load_prompt(self, filename: str) -> str:
        """Load a prompt from a .txt file."""
        filepath = self.prompts_dir / f"{filename}.txt"
        if not filepath.exists():
            raise FileNotFoundError(f"Prompt file not found: {filepath}")

        with open(filepath, "r", encoding="utf-8") as f:
            return f.read().strip()

    def load_system_prompt(self) -> str:
        """Load the system prompt for the AI persona."""
        return self.load_prompt("persona_system")

    def load_outline_prompt(self) -> str:
        """Load the outline generation prompt."""
        return self.load_prompt("outline_generation")

    def load_section_prompt(self) -> str:
        """Load the section writing prompt."""
        return self.load_prompt("section_writer")

    def load_diagram_prompt(self) -> str:
        """Load the diagram generation prompt."""
        return self.load_prompt("diagram_suggest")

    def list_available_prompts(self) -> list[str]:
        """List all available prompts."""
        if not self.prompts_dir.exists():
            return []
        return [f.stem for f in self.prompts_dir.glob("*.txt")]
