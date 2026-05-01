"""
Nokri Scraper Service (v2-hardened)
FastAPI entry point with enhanced monitoring and strict validation.
"""

import os
import sys
import json

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from pydantic import BaseModel, Field
from agents import orchestrator
from agents.token_tracker import tracker
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


def require_internal_api_key(x_internal_api_key: str | None = Header(default=None)):
    expected_key = os.getenv("INTERNAL_API_KEY")
    if expected_key and x_internal_api_key != expected_key:
        raise HTTPException(status_code=401, detail="Unauthorized")


app = FastAPI(
    title="Nokri Job Discovery Agent",
    version="2.1.0-hardened"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DiscoverRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=100)
    location: str = Field(..., min_length=2, max_length=100)
    limit: int = Field(default=20, ge=1, le=50)
    max_age_days: int = Field(default=30, ge=1, le=90)
    structured_only: bool = False

@app.get("/health")
async def health():
    return {"status": "healthy", "version": "2.1.0-hardened"}

@app.get("/stats", dependencies=[Depends(require_internal_api_key)])
async def stats():
    return {
        "status": "healthy",
        "token_usage": tracker.report(),
        "orchestrator_metrics": orchestrator.ORCHESTRATOR_STATS,
        "config": {
            "structured_path": "JobSpy",
            "unstructured_path": "ScrapeGraphAI + Gemini 2.0 Flash"
        }
    }

@app.post("/discover", dependencies=[Depends(require_internal_api_key)])
async def discover(request: DiscoverRequest):
    """
    Hardened endpoint to discover jobs.
    """
    try:
        jobs = await orchestrator.discover_jobs(
            query=request.query,
            location=request.location,
            limit=request.limit
        )
        return {
            "jobs": jobs,
            "count": len(jobs),
            "token_usage": tracker.report(),
            "metrics": {
                "request_id": os.getpid(),
                "status": "success" if jobs else "no_results"
            }
        }
    except Exception as e:
        print(f"ERROR in /discover: {str(e)}", file=sys.stderr)
        raise HTTPException(status_code=500, detail="Internal processing error")

@app.post("/discover/stream", dependencies=[Depends(require_internal_api_key)])
async def discover_stream(request: DiscoverRequest):
    """
    Streaming endpoint that yields JSON events.
    """
    async def event_generator():
        try:
            async for event in orchestrator.discover_streaming(
                query=request.query,
                location=request.location,
                limit=request.limit
            ):
                yield f"{json.dumps(event)}\n"
        except Exception as e:
            error_event = {"stage": "error", "status": "failed", "message": str(e)}
            yield f"{json.dumps(error_event)}\n"

    return StreamingResponse(
        event_generator(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
