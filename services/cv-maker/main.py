import os
import json
import sys
from dotenv import load_dotenv

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8", errors="replace")

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

# Load environment variables
load_dotenv()

from models import CVRequest, CVResponse
from orchestrator import run_cv_pipeline, run_cv_pipeline_streaming


def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
    return [origin.strip() for origin in raw_origins.split(",") if origin.strip()]


def require_internal_api_key(x_internal_api_key: str | None = Header(default=None)):
    expected_key = os.getenv("INTERNAL_API_KEY")
    if expected_key and x_internal_api_key != expected_key:
        raise HTTPException(status_code=401, detail="Unauthorized")


app = FastAPI(
    title="Nokri CV Maker",
    description="Generates tailored CVs from user profile + job listing",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/generate", response_model=CVResponse, dependencies=[Depends(require_internal_api_key)])
async def generate_cv(request: CVRequest):
    """
    Generate a tailored CV for a specific job listing.
    """
    try:
        result = await run_cv_pipeline(
            user_profile=request.user_profile,
            job=request.job,
            template=request.template,
        )
        return result
    except Exception:
        raise HTTPException(status_code=500, detail="CV generation failed")


@app.post("/generate/stream", dependencies=[Depends(require_internal_api_key)])
async def generate_cv_stream(request: CVRequest):
    """
    Streaming endpoint that yields NDJSON progress events.
    """
    async def event_generator():
        try:
            async for event in run_cv_pipeline_streaming(
                user_profile=request.user_profile,
                job=request.job,
                template=request.template,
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


@app.get("/health")
def health():
    return {"status": "ok", "service": "cv_maker"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
