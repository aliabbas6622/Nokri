import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from pipeline.models import ReviewRequest, ReviewResponse
from pipeline.orchestrator import run_reviews_pipeline

app = FastAPI(
    title="Nokri Reviews Extractor",
    description="Extracts company reviews from Glassdoor, Indeed, Blind, Levels.fyi",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/reviews", response_model=ReviewResponse)
async def get_reviews(request: ReviewRequest):
    """
    Get company reviews and ratings.

    Takes:
      - company: company name (e.g. "Google")
      - job_title: optional, used to filter interview reviews
      - force_refresh: bypass cache and re-scrape

    Returns:
      - ratings: numeric scores across dimensions
      - snippets: recent review text from each source
      - cache_hit: whether data came from cache
      - scraped_at: timestamp of when data was fetched
    """
    try:
        result = await run_reviews_pipeline(
            company=request.company,
            job_title=request.job_title,
            force_refresh=request.force_refresh,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok", "service": "reviews"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8002))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
