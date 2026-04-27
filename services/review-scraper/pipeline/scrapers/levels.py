"""
Levels.fyi Scraper
──────────────────
Scrapes compensation + interview data from Levels.fyi.
Best source for tech company salary benchmarks and interview difficulty.

Strategy:
1. Hit levels.fyi/company/{slug}/interview
2. Parse interview difficulty, experience ratings, and recent interview reports.
"""

import re
import random
import httpx
from bs4 import BeautifulSoup
from typing import Optional

from ..models import Ratings, ReviewSnippet, SourceStatus
from ..config import USER_AGENTS, MAX_SNIPPETS_PER_SOURCE, REQUEST_TIMEOUT


def _headers() -> dict:
    return {
        "User-Agent": random.choice(USER_AGENTS),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Referer": "https://www.levels.fyi/",
    }


def _slugify(company: str) -> str:
    """Levels.fyi uses PascalCase-ish slugs but also accepts lowercase-hyphen."""
    slug = re.sub(r"[^a-zA-Z0-9\s]", "", company)
    slug = re.sub(r"\s+", "-", slug.strip())
    return slug


def _safe_float(text: Optional[str]) -> Optional[float]:
    if not text:
        return None
    try:
        return round(float(re.sub(r"[^\d.]", "", text.strip())), 1)
    except (ValueError, AttributeError):
        return None


async def _fetch_page(url: str) -> Optional[BeautifulSoup]:
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code == 200 and len(resp.text) > 500:
        return BeautifulSoup(resp.text, "html.parser")

    # Playwright fallback for JS-rendered pages
    try:
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            page = await browser.new_page()
            await page.set_extra_http_headers({"User-Agent": random.choice(USER_AGENTS)})
            await page.goto(url, timeout=REQUEST_TIMEOUT * 1000)
            await page.wait_for_load_state("networkidle", timeout=10000)
            html = await page.content()
            await browser.close()
            return BeautifulSoup(html, "html.parser")
    except Exception:
        return None


def _parse_interview_ratings(soup: BeautifulSoup) -> Ratings:
    ratings = Ratings()

    # Interview difficulty — Levels shows "Easy / Medium / Hard"
    diff_el = soup.find(string=re.compile(r"(easy|medium|hard)", re.I))
    if diff_el:
        text = diff_el.lower()
        if "easy" in text:
            ratings.interview_difficulty = "easy"
        elif "hard" in text:
            ratings.interview_difficulty = "hard"
        else:
            ratings.interview_difficulty = "medium"

    # Interview experience — positive / neutral / negative
    exp_el = soup.find(string=re.compile(r"(positive|negative|neutral)", re.I))
    if exp_el:
        text = exp_el.lower()
        if "positive" in text:
            ratings.interview_experience = "positive"
        elif "negative" in text:
            ratings.interview_experience = "negative"
        else:
            ratings.interview_experience = "neutral"

    # Overall company rating if available
    rating_el = soup.select_one("[class*='rating']") or soup.select_one("[class*='score']")
    if rating_el:
        val = _safe_float(rating_el.get_text())
        if val and val <= 5:
            ratings.overall = val

    return ratings


def _parse_interview_snippets(soup: BeautifulSoup, job_title: Optional[str] = None) -> list[ReviewSnippet]:
    snippets = []

    # Interview report cards
    report_els = (
        soup.select("[class*='interviewReport']") or
        soup.select("[class*='interview-report']") or
        soup.select("[class*='InterviewCard']") or
        soup.select("div[class*='report']")
    )

    for el in report_els[:MAX_SNIPPETS_PER_SOURCE]:
        snippet = ReviewSnippet(source="levels", text="")

        # Role/level
        role_el = (
            el.select_one("[class*='title']") or
            el.select_one("[class*='level']") or
            el.select_one("[class*='role']")
        )
        if role_el:
            snippet.role = role_el.get_text(strip=True)[:80]

        # Date
        date_el = el.select_one("time") or el.select_one("[class*='date']")
        if date_el:
            snippet.date = date_el.get("datetime") or date_el.get_text(strip=True)

        # Difficulty as rating proxy (easy=5, medium=3, hard=1)
        diff_el = el.find(string=re.compile(r"(easy|medium|hard)", re.I))
        if diff_el:
            diff = diff_el.strip().lower()
            snippet.rating = {"easy": 5.0, "medium": 3.0, "hard": 1.0}.get(diff)

        # Interview process text
        process_el = (
            el.select_one("[class*='process']") or
            el.select_one("[class*='description']") or
            el.select_one("p")
        )
        if process_el:
            snippet.pros = process_el.get_text(strip=True)[:300]

        snippet.text = el.get_text(separator=" ", strip=True)[:500]

        if snippet.text:
            snippets.append(snippet)

    return snippets


async def scrape_levels(
    company: str,
    job_title: Optional[str] = None
) -> tuple[Optional[Ratings], list[ReviewSnippet], SourceStatus]:
    status = SourceStatus(source="levels", success=False)

    try:
        slug = _slugify(company)
        url = f"https://www.levels.fyi/company/{slug}/interview"

        soup = await _fetch_page(url)
        if not soup:
            status.error = "Could not fetch Levels.fyi page"
            return None, [], status

        ratings = _parse_interview_ratings(soup)
        snippets = _parse_interview_snippets(soup, job_title)

        status.success = True
        status.snippets_found = len(snippets)
        return ratings, snippets, status

    except Exception as e:
        status.error = str(e)[:200]
        return None, [], status
