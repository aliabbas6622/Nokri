import os
import httpx
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv

load_dotenv()

PROJECT_REF = os.getenv("SUPABASE_PROJECT_REF", "gshwuykrawgdymfmrfes")
SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")

BASE_URL = f"https://{PROJECT_REF}.supabase.co/rest/v1"

HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation"
}

async def save_job_listings(jobs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    if not jobs:
        return []

    # Map scraper fields to DB fields if necessary
    db_jobs = []
    for job in jobs:
        db_job = {
            "title": job.get("title"),
            "company": job.get("company"),
            "location": job.get("location"),
            "salary_min": job.get("salary_min"),
            "salary_max": job.get("salary_max"),
            "salary_currency": job.get("salary_currency"),
            "job_type": job.get("job_type"),
            "jd_text": job.get("jd_text", job.get("description", "")),
            "apply_url": job.get("apply_url", job.get("job_url")),
            "date_posted": job.get("date_posted"),
            "source": job.get("source"),
            "source_score": job.get("source_score")
        }
        db_jobs.append(db_job)

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{BASE_URL}/job_listings",
            headers=HEADERS,
            json=db_jobs
        )
        resp.raise_for_status()
        return resp.json()

async def track_application(user_id: int, job_id: int, status: str = "Applied", stage: str = "Initial"):
    data = {
        "user_id": user_id,
        "job_id": job_id,
        "status": status,
        "stage": stage
    }
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{BASE_URL}/application_tracking",
            headers=HEADERS,
            json=data
        )
        resp.raise_for_status()
        return resp.json()[0]
