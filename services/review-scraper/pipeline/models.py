from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime


# ─── Input ────────────────────────────────────────────────────────────────────

class ReviewRequest(BaseModel):
    company: str = Field(..., description="Company name e.g. 'Google'")
    job_title: Optional[str] = Field(None, description="Optional — filters interview reviews")
    force_refresh: bool = Field(False, description="Bypass cache and re-scrape")


# ─── Output ───────────────────────────────────────────────────────────────────

class Ratings(BaseModel):
    overall: Optional[float] = None           # 0-5 scale
    culture: Optional[float] = None
    salary: Optional[float] = None
    management: Optional[float] = None
    work_life_balance: Optional[float] = None
    interview_difficulty: Optional[str] = None   # "easy" | "medium" | "hard"
    interview_experience: Optional[str] = None   # "positive" | "neutral" | "negative"
    recommend_to_friend: Optional[float] = None  # percentage
    review_count: Optional[int] = None


class ReviewSnippet(BaseModel):
    source: str                    # "glassdoor" | "indeed" | "blind" | "levels"
    text: str                      # raw review text
    rating: Optional[float] = None
    role: Optional[str] = None     # reviewer's role if available
    date: Optional[str] = None
    pros: Optional[str] = None
    cons: Optional[str] = None


class SourceStatus(BaseModel):
    source: str
    success: bool
    error: Optional[str] = None
    snippets_found: int = 0


class ReviewResponse(BaseModel):
    company: str
    job_title: Optional[str] = None
    ratings: Ratings
    snippets: List[ReviewSnippet] = []
    sources: List[SourceStatus] = []
    cache_hit: bool = False
    scraped_at: str                # ISO timestamp
    cache_expires_at: Optional[str] = None
