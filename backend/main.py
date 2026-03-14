"""FastAPI entry point for Technical Write-up Assistant."""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from backend.db.database import init_db
from backend.api import routes

# Initialize database
init_db()

app = FastAPI(
    title="Technical Write-up Assistant",
    description="Generate architect-level technical articles with AI",
    version="0.1.0"
)

# Configure CORS
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(routes.health.router)
app.include_router(routes.articles.router)
app.include_router(routes.diagrams.router)
app.include_router(routes.export.router)
app.include_router(routes.publish.router)
app.include_router(routes.knowledge.router)

@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Technical Write-up Assistant API", "status": "ready"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
