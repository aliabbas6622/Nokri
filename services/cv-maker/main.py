import os
import base64
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from models import CVRequest, CVResponse
from orchestrator import run_cv_pipeline

app = FastAPI(
    title="Nokri CV Maker",
    description="Generates tailored CVs from user profile + job listing",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/generate", response_model=CVResponse)
async def generate_cv(request: CVRequest):
    """
    Generate a tailored CV for a specific job listing.

    Takes:
      - user_profile: candidate's raw profile data
      - job: a job object as returned by /discover
      - template: one of "modern" | "minimal" | "classic"

    Returns:
      - cv_json: structured CV data
      - pdf_base64: base64-encoded PDF
      - token_usage: LLM token stats
    """
    try:
        result = await run_cv_pipeline(
            user_profile=request.user_profile,
            job=request.job,
            template=request.template,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok", "service": "cv_maker"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
