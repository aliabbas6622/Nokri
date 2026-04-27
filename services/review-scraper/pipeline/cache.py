"""
Cache Layer — Supabase
──────────────────────
Stores and retrieves review data from Supabase with 24hr TTL.
Table: company_reviews
  - id (uuid, pk)
  - company_key (text, unique) — normalized company name
  - data (jsonb) — full ReviewResponse as JSON
  - scraped_at (timestamptz)
  - expires_at (timestamptz)

Run this SQL in Supabase to create the table:

  CREATE TABLE IF NOT EXISTS company_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_key TEXT UNIQUE NOT NULL,
    data JSONB NOT NULL,
    scraped_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_company_reviews_key ON company_reviews(company_key);
  CREATE INDEX IF NOT EXISTS idx_company_reviews_expires ON company_reviews(expires_at);
"""

import re
import json
import httpx
from datetime import datetime, timezone, timedelta
from typing import Optional

from .config import SUPABASE_URL, SUPABASE_SERVICE_KEY, CACHE_TTL_SECONDS
from .models import ReviewResponse


SUPABASE_HEADERS = {
    "apikey": SUPABASE_SERVICE_KEY,
    "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=minimal",
}

TABLE = "company_reviews"


def _normalize_key(company: str) -> str:
    """Normalize company name to a stable cache key."""
    return re.sub(r"[^a-z0-9]", "_", company.lower().strip()).strip("_")


async def get_cached(company: str) -> Optional[ReviewResponse]:
    """
    Returns cached ReviewResponse if exists and not expired.
    Returns None if cache miss or expired.
    """
    key = _normalize_key(company)
    now = datetime.now(timezone.utc).isoformat()

    url = f"{SUPABASE_URL}/rest/v1/{TABLE}"
    params = {
        "company_key": f"eq.{key}",
        "expires_at": f"gt.{now}",
        "select": "data",
        "limit": "1",
    }

    async with httpx.AsyncClient() as client:
        resp = await client.get(url, headers=SUPABASE_HEADERS, params=params, timeout=10)

    if resp.status_code != 200:
        return None

    rows = resp.json()
    if not rows:
        return None

    try:
        return ReviewResponse(**rows[0]["data"])
    except Exception:
        return None


async def set_cache(company: str, review: ReviewResponse) -> None:
    """
    Upserts the review data into Supabase cache.
    Uses ON CONFLICT to update if the company_key already exists.
    """
    key = _normalize_key(company)
    now = datetime.now(timezone.utc)
    expires = now + timedelta(seconds=CACHE_TTL_SECONDS)

    review.cache_hit = False
    review.cache_expires_at = expires.isoformat()

    payload = {
        "company_key": key,
        "data": review.model_dump(),
        "scraped_at": now.isoformat(),
        "expires_at": expires.isoformat(),
    }

    url = f"{SUPABASE_URL}/rest/v1/{TABLE}"
    headers = {**SUPABASE_HEADERS, "Prefer": "resolution=merge-duplicates,return=minimal"}

    async with httpx.AsyncClient() as client:
        await client.post(url, headers=headers, json=payload, timeout=10)
