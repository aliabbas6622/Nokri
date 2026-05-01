"""
Orchestrator Module (v3)
Advanced pipeline with ATS routing and content-aware deduplication.
"""

import time
import sys
import asyncio
from typing import List, Dict, AsyncGenerator
from .token_tracker import tracker
from . import search_agent
from . import quality_filter
from . import scrape_agent
from . import ats_router
from . import deduplicator
from . import structure_agent

# Stats
ORCHESTRATOR_STATS = {
    "total_requests": 0,
    "total_jobs_found": 0,
    "avg_latency": 0
}

def log_event(event_type: str, data: dict):
    """Print structured event for debugging"""
    print(f"[EVENT] {event_type}: {data}", file=sys.stderr)

async def discover_jobs_streaming(query: str, location: str, limit: int = 20) -> AsyncGenerator[Dict, None]:
    """
    Async generator that yields progress events and final results.
    """
    start_time = time.time()
    ORCHESTRATOR_STATS["total_requests"] += 1

    log_event("START", {"query": query, "location": location})
    yield {"stage": "searching", "status": "starting", "message": f"Searching for {query} in {location}..."}

    try:
        # 1. Search & Tag
        log_event("STAGE", {"stage": "searching", "status": "running"})
        yield {"stage": "searching", "status": "running", "message": "Searching job boards and aggregators..."}
        tagged_urls = await search_agent.search(query, location, limit * 3)
        yield {"stage": "searching", "status": "complete", "message": f"Found {len(tagged_urls)} potential listings", "count": len(tagged_urls)}
        await asyncio.sleep(0.1)  # Brief pause for UI update

        # 2. Rank & Preliminary Filter
        log_event("STAGE", {"stage": "filtering", "status": "running"})
        yield {"stage": "filtering", "status": "running", "message": "Filtering by quality signals..."}
        scored_urls = quality_filter.filter_and_rank(tagged_urls, limit * 2)
        yield {"stage": "filtering", "status": "complete", "message": f"Filtered to {len(scored_urls)} quality URLs", "count": len(scored_urls)}
        await asyncio.sleep(0.1)

        # 3. Hybrid Scraping (ATS API > JobSpy > Fallback) - Run in parallel
        log_event("STAGE", {"stage": "scraping", "status": "running"})
        yield {"stage": "scraping", "status": "running", "message": "Scraping job details from multiple sources..."}

        # Prepare scraping tasks
        unstructured_urls = [u for u in scored_urls if not u["is_structured"]]

        # Run both scraping operations concurrently
        jobspy_task = scrape_agent.scrape_structured(query, location, limit)
        sgai_task = scrape_agent.scrape_unstructured(unstructured_urls)

        # Wait for both to complete
        jobspy_results, sgai_raw_results = await asyncio.gather(jobspy_task, sgai_task)

        yield {"stage": "scraping", "status": "partial", "message": f"Got {len(jobspy_results)} structured results", "count": len(jobspy_results)}
        yield {"stage": "scraping", "status": "complete", "message": f"Scraping complete", "count": len(sgai_raw_results)}
        await asyncio.sleep(0.1)

        # 4. Intelligent Structuring (LLM only for messy data)
        log_event("STAGE", {"stage": "structuring", "status": "running"})
        yield {"stage": "structuring", "status": "running", "message": "Structuring and validating job data..."}
        structured_sgai = await structure_agent.structure(sgai_raw_results)
        yield {"stage": "structuring", "status": "complete", "message": f"Structured {len(structured_sgai)} listings", "count": len(structured_sgai)}
        await asyncio.sleep(0.1)

        # 5. Advanced Deduplication (MinHash)
        log_event("STAGE", {"stage": "deduplicating", "status": "running"})
        yield {"stage": "deduplicating", "status": "running", "message": "Removing duplicate listings..."}
        all_jobs = jobspy_results + structured_sgai
        unique_jobs = deduplicator.deduplicate_content(all_jobs)
        yield {"stage": "deduplicating", "status": "complete", "message": f"Found {len(unique_jobs)} unique jobs", "count": len(unique_jobs)}
        await asyncio.sleep(0.1)

        # 6. Final Ranking
        sorted_jobs = sorted(unique_jobs, key=lambda x: x.get("source_score", 0), reverse=True)
        final_list = sorted_jobs[:limit]

        latency = time.time() - start_time
        ORCHESTRATOR_STATS["total_jobs_found"] += len(final_list)
        ORCHESTRATOR_STATS["avg_latency"] = (
            (ORCHESTRATOR_STATS["avg_latency"] * (ORCHESTRATOR_STATS["total_requests"] - 1) + latency)
            / ORCHESTRATOR_STATS["total_requests"]
        )

        log_event("COMPLETE", {"count": len(final_list), "latency": latency})
        yield {
            "stage": "done",
            "status": "complete",
            "message": f"Discovery complete! Found {len(final_list)} jobs in {latency:.1f}s",
            "jobs": final_list,
            "count": len(final_list),
            "token_usage": tracker.report() if 'tracker' in dir() else {}
        }

    except Exception as e:
        error_msg = str(e)
        print(f"Orchestrator v3 Error: {error_msg}", file=sys.stderr)
        log_event("ERROR", {"error": error_msg})
        yield {"stage": "error", "status": "failed", "message": f"Error: {error_msg}", "error": error_msg}


# Keep old function for backwards compatibility
async def discover_jobs(query: str, location: str, limit: int = 20) -> List[Dict]:
    """Legacy non-streaming version"""
    result = []
    async for event in discover_jobs_streaming(query, location, limit):
        if event.get("stage") == "done":
            result = event.get("jobs", [])
    return result


async def discover_streaming(
    query: str,
    location: str,
    limit: int = 20
):
    """
    Stream results as they become available, rather than waiting for all to complete.
    Yields each job immediately when ready.
    """
    # Stage 1 + 2 run first (fast — no scraping yet)
    tagged_urls = await search_agent.search(
        query, location, limit * 3
    )
    scored_urls = quality_filter.filter_and_rank(
        tagged_urls, limit * 2
    )

    # Stage 3+4 yield each job as soon as it's ready
    # Don't wait for all jobs before yielding any

    structured_urls = [u for u in scored_urls
                       if u["is_structured"]]
    unstructured_urls = [u for u in scored_urls
                         if not u["is_structured"]]

    # JobSpy results — yield immediately when ready
    jobspy_jobs = await scrape_agent.scrape_structured(
        query, location, limit
    )
    for job in jobspy_jobs:
        yield job  # send to frontend immediately

    # Unstructured — yield each as it completes
    async for job in scrape_agent.scrape_unstructured_stream(
        unstructured_urls
    ):
        structured = await structure_agent.structure_one(job)
        if structured:
            yield structured  # send immediately, don't batch
