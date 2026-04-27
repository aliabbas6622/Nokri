"""
Reviews Orchestrator
─────────────────────
Connects the full reviews pipeline:

  1. Check Supabase cache — return immediately if hit
  2. Scrape all 4 sources in parallel (asyncio.gather)
  3. Merge ratings from all sources
  4. Combine snippets (up to MAX_SNIPPETS_PER_SOURCE per source)
  5. Store result in Supabase cache
  6. Return ReviewResponse
"""

import asyncio
from datetime import datetime, timezone
from typing import Optional

from .models import ReviewResponse, Ratings, ReviewSnippet, SourceStatus
from .cache import get_cached, set_cache
from .merger import merge_ratings
from .scrapers.glassdoor import scrape_glassdoor
from .scrapers.indeed import scrape_indeed
from .scrapers.blind import scrape_blind
from .scrapers.levels import scrape_levels
from .config import HAS_SUPABASE


async def run_reviews_pipeline(
    company: str,
    job_title: Optional[str],
    force_refresh: bool,
) -> ReviewResponse:

    # ── 1. Cache check ───────────────────────────────────────────────────────
    if HAS_SUPABASE and not force_refresh:
        cached = await get_cached(company)
        if cached:
            cached.cache_hit = True
            return cached

    # ── 2. Scrape all sources in parallel ────────────────────────────────────
    results = await asyncio.gather(
        scrape_glassdoor(company),
        scrape_indeed(company),
        scrape_blind(company),
        scrape_levels(company, job_title),
        return_exceptions=True,
    )

    all_ratings = []
    all_snippets: list[ReviewSnippet] = []
    all_statuses: list[SourceStatus] = []

    for result in results:
        if isinstance(result, Exception):
            # Gather returned an exception — record as failed source
            all_statuses.append(SourceStatus(
                source="unknown",
                success=False,
                error=str(result)[:200],
            ))
            continue

        ratings, snippets, status = result
        all_ratings.append(ratings)
        all_snippets.extend(snippets)
        all_statuses.append(status)

    # ── 3. Merge ratings ─────────────────────────────────────────────────────
    merged_ratings = merge_ratings(all_ratings)

    # ── 4. Sort snippets — put rated ones first ───────────────────────────────
    all_snippets.sort(key=lambda s: s.rating or 0, reverse=True)

    # ── 5. Build response ─────────────────────────────────────────────────────
    now = datetime.now(timezone.utc).isoformat()

    response = ReviewResponse(
        company=company,
        job_title=job_title,
        ratings=merged_ratings,
        snippets=all_snippets,
        sources=all_statuses,
        cache_hit=False,
        scraped_at=now,
    )

    # ── 6. Cache result ──────────────────────────────────────────────────────
    if HAS_SUPABASE:
        await set_cache(company, response)

    return response
