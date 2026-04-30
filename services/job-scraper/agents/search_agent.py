import sqlite3
import json
"""
Search Agent Module (v2-hardened)
Searches for job listing URLs with exponential backoff, User-Agent rotation, and caching.
"""

import asyncio
import random
import sys
import urllib.parse
import time
from typing import List, Dict, Optional
from crawl4ai import AsyncWebCrawler, CrawlerRunConfig, CacheMode

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
]

STRUCTURED_SOURCES = ["indeed", "linkedin", "glassdoor", "ziprecruiter"]
UNSTRUCTURED_SOURCES = ["greenhouse", "lever", "ashby", "workday", "smartrecruiters", "wellfound", "breezy", "recruitee", "jobvite", "bamboohr", "teamtailor"]

# Simple in-memory cache: hash(query+location) -> {timestamp, results}
CACHE_TTL = 3600 # 1 hour
CACHE_DB = "search_cache.db"

def init_db():
    conn = sqlite3.connect(CACHE_DB)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS search_cache
                 (cache_key TEXT PRIMARY KEY, timestamp REAL, results TEXT)''')
    conn.commit()
    conn.close()

init_db()

def get_cached_results(cache_key: str):
    try:
        conn = sqlite3.connect(CACHE_DB)
        c = conn.cursor()
        c.execute("SELECT timestamp, results FROM search_cache WHERE cache_key=?", (cache_key,))
        row = c.fetchone()
        conn.close()
        if row:
            timestamp, results_json = row
            if time.time() - timestamp < CACHE_TTL:
                return json.loads(results_json)
    except Exception as e:
        print(f"Cache Read Error: {e}", file=sys.stderr)
    return None

def set_cached_results(cache_key: str, results: list):
    try:
        conn = sqlite3.connect(CACHE_DB)
        c = conn.cursor()
        c.execute("INSERT OR REPLACE INTO search_cache (cache_key, timestamp, results) VALUES (?, ?, ?)",
                  (cache_key, time.time(), json.dumps(results)))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Cache Write Error: {e}", file=sys.stderr)


def get_source_and_structure(url: str) -> Dict[str, any]:
    """Identifies the source and whether it is structured."""
    url_lower = url.lower()
    source = "unknown"

    for s in STRUCTURED_SOURCES + UNSTRUCTURED_SOURCES:
        if s in url_lower:
            source = s
            break

    is_structured = source in STRUCTURED_SOURCES
    return {"source": source, "is_structured": is_structured}

async def fetch_with_retry(crawler, url, query_text, max_retries=3):
    """Fetches a URL with exponential backoff and rotating User-Agents."""
    for attempt in range(max_retries):
        try:
            user_agent = random.choice(USER_AGENTS)
            config = CrawlerRunConfig(
                cache_mode=CacheMode.BYPASS,
                user_agent=user_agent
            )

            result = await crawler.arun(url=url, config=config)

            found_links = []
            if result.success:
                links = result.links.get("internal", []) + result.links.get("external", [])
                for link in links:
                    href = link.get("href", "")
                    if href.startswith("https://") and "google.com" not in href and "bing.com" not in href:
                        found_links.append(href)

                if not found_links and ("detected unusual traffic" in result.html.lower() or "blocked" in result.html.lower()):
                    raise Exception("Anti-bot detected")

                return found_links
            else:
                raise Exception(f"Crawl failed: {result.error_message}")

        except Exception as e:
            wait_time = (2 ** attempt) + random.random()
            print(f"Attempt {attempt+1} failed for {query_text}: {str(e)}. Retrying in {wait_time:.2f}s...", file=sys.stderr)
            await asyncio.sleep(wait_time)

    return []

async def search(query: str, location: str, limit: int = 50) -> List[Dict]:
    """
    Searches for job listing URLs with caching and resilience.
    """
    cache_key = f"{query.lower()}:{location.lower()}"
    now = time.time()

    cached = get_cached_results(cache_key)
    if cached:
        print(f"Search cache hit for: {cache_key}")
        return cached

    search_queries = [
        f"{query} {location} jobs site:greenhouse.io",
        f"{query} {location} site:lever.co",
        f"{query} {location} site:ashbyhq.com",
        f"{query} {location} site:linkedin.com/jobs",
        f"{query} {location} site:indeed.com/viewjob",
        f"{query} {location} site:wellfound.com/jobs",
        f"{query} {location} jobs site:breezy.hr",
        f"{query} {location} jobs site:workable.com",
        f"{query} {location} jobs site:recruitee.com",
        f"{query} {location} jobs site:applytojob.com",
        f"{query} {location} jobs site:bamboohr.com",
        f"{query} {location} jobs site:teamtailor.com",
        f"{query} {location} jobs site:smartrecruiters.com",
        f"{query} {location} hiring 2025 2026",
    ]

    all_tagged_urls = []
    seen_urls = set()

    semaphore = asyncio.Semaphore(3)

    async with AsyncWebCrawler(verbose=False) as crawler:
        async def search_task(q):
            async with semaphore:
                encoded_query = urllib.parse.quote(q)
                google_url = f"https://www.google.com/search?q={encoded_query}"
                found_links = await fetch_with_retry(crawler, google_url, q)
                if not found_links:
                    print(f"Google failed for '{q}', trying Bing fallback...", file=sys.stderr)
                    bing_url = f"https://www.bing.com/search?q={encoded_query}"
                    found_links = await fetch_with_retry(crawler, bing_url, f"BING:{q}")
                return found_links

        tasks = [search_task(q) for q in search_queries]
        results_list = await asyncio.gather(*tasks)

        for found_links in results_list:
            for url in found_links:
                if url not in seen_urls:
                    tag_info = get_source_and_structure(url)
                    all_tagged_urls.append({
                        "url": url,
                        **tag_info
                    })
                    seen_urls.add(url)
                    if len(all_tagged_urls) >= limit:
                        break

    results = all_tagged_urls[:limit]
    set_cached_results(cache_key, results)
    return results
