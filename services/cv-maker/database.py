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

async def get_user_profile(email: str) -> Optional[Dict[str, Any]]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{BASE_URL}/user_profiles?email=eq.{email}",
            headers=HEADERS
        )
        if resp.status_code == 200 and resp.json():
            return resp.json()[0]
        return None

async def save_cv(cv_data: Dict[str, Any]) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{BASE_URL}/cvs",
            headers=HEADERS,
            json=cv_data
        )
        resp.raise_for_status()
        return resp.json()[0]

async def get_job_listing(job_id: int) -> Optional[Dict[str, Any]]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{BASE_URL}/job_listings?id=eq.{job_id}",
            headers=HEADERS
        )
        if resp.status_code == 200 and resp.json():
            return resp.json()[0]
        return None
