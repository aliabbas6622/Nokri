import os
import base64
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional

from models import CVRequest, CVResponse, UserProfile, JobObject
from orchestrator import run_cv_pipeline
from database import get_user_profile, save_cv, get_job_listing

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

@app.post("/generate_from_db")
async def generate_from_db(
    user_email: str = Body(...),
    job_id: int = Body(...),
    template: str = Body("modern")
):
    """
    Generate CV using data from database.
    """
    try:
        db_user = await get_user_profile(user_email)
        if not db_user:
            raise HTTPException(status_code=404, detail="User not found")

        db_job = await get_job_listing(job_id)
        if not db_job:
            raise HTTPException(status_code=404, detail="Job not found")

        # Convert DB models to Pydantic models
        user_profile = UserProfile(**db_user)
        job = JobObject(**db_job)

        result = await run_cv_pipeline(
            user_profile=user_profile,
            job=job,
            template=template,
        )

        # Save to DB
        cv_record = {
            "user_id": db_user["id"],
            "job_id": job_id,
            "cv_json": result.cv_json.model_dump(),
            "pdf_base64": result.pdf_base64,
            "template_used": template,
            "token_usage": result.token_usage.model_dump()
        }
        await save_cv(cv_record)

        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok", "service": "cv_maker"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
