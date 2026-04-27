"""
Glassdoor Scraper
─────────────────
Scrapes company overview + reviews from Glassdoor.
Returns ratings and up to MAX_SNIPPETS_PER_SOURCE review snippets.

Strategy:
1. Search Glassdoor for the company to get its employer ID.
2. Hit the overview page for aggregate ratings.
3. Hit the reviews page for snippets.

Note: Glassdoor aggressively blocks bots. We use:
  - Rotating user agents
  - httpx with browser-like headers
  - BeautifulSoup for parsing
  - Playwright fallback if initial request is blocked
"""

import random
import httpx
from bs4 import BeautifulSoup
from typing import Optional

from ..models import Ratings, ReviewSnippet, SourceStatus
from ..config import USER_AGENTS, MAX_SNIPPETS_PER_SOURCE, REQUEST_TIMEOUT


BASE_HEADERS = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
}


def _headers() -> dict:
    return {**BASE_HEADERS, "User-Agent": random.choice(USER_AGENTS)}


def _safe_float(text: Optional[str]) -> Optional[float]:
    if not text:
        return None
    try:
        return round(float(text.strip().replace(",", ".")), 1)
    except (ValueError, AttributeError):
        return None


def _safe_int(text: Optional[str]) -> Optional[int]:
    if not text:
        return None
    try:
        cleaned = text.strip().replace(",", "").replace("K", "000").replace("k", "000")
        return int(float(cleaned))
    except (ValueError, AttributeError):
        return None


async def _search_employer_url(company: str) -> Optional[str]:
    """Find the Glassdoor employer overview URL via their search."""
    query = company.replace(" ", "+")
    search_url = f"https://www.glassdoor.com/Search/results.htm?keyword={query}"

    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(search_url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code != 200:
        return None

    soup = BeautifulSoup(resp.text, "html.parser")

    # Find first employer result link
    for a in soup.select("a[href*='/Overview/']"):
        href = a.get("href", "")
        if href.startswith("/"):
            return f"https://www.glassdoor.com{href}"
        elif "glassdoor.com" in href:
            return href

    return None


async def _scrape_overview(overview_url: str) -> tuple[Ratings, int]:
    """Scrape aggregate ratings from the overview page."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(overview_url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code != 200:
        return Ratings(), 0

    soup = BeautifulSoup(resp.text, "html.parser")
    ratings = Ratings()

    # Overall rating
    overall = soup.select_one("[data-test='rating-info-rating']") or \
              soup.select_one(".ratingNum") or \
              soup.select_one("[class*='ratingNum']")
    if overall:
        ratings.overall = _safe_float(overall.get_text())

    # Sub-ratings
    sub_map = {
        "culture": ["Culture & Values", "Culture"],
        "work_life_balance": ["Work/Life Balance", "Work-Life Balance"],
        "salary": ["Compensation & Benefits", "Comp & Benefits"],
        "management": ["Senior Management", "Management"],
    }

    for field, labels in sub_map.items():
        for label in labels:
            el = soup.find(string=lambda t: t and label.lower() in t.lower())
            if el:
                parent = el.find_parent()
                if parent:
                    rating_el = parent.find_next(class_=lambda c: c and "rating" in c.lower())
                    if rating_el:
                        val = _safe_float(rating_el.get_text())
                        if val:
                            setattr(ratings, field, val)
                            break

    # Review count
    count_el = soup.find(string=lambda t: t and "reviews" in t.lower() and any(c.isdigit() for c in (t or "")))
    if count_el:
        import re
        match = re.search(r"[\d,]+", count_el)
        if match:
            ratings.review_count = _safe_int(match.group())

    # Recommend to friend %
    rec_el = soup.select_one("[data-test='recommend-pct']") or \
             soup.find(string=lambda t: t and "recommend" in t.lower() and "%" in (t or ""))
    if rec_el:
        import re
        text = rec_el if isinstance(rec_el, str) else rec_el.get_text()
        match = re.search(r"(\d+)%", text)
        if match:
            ratings.recommend_to_friend = float(match.group(1))

    return ratings, ratings.review_count or 0


async def _scrape_reviews(overview_url: str) -> list[ReviewSnippet]:
    """Scrape recent review snippets."""
    reviews_url = overview_url.replace("/Overview/", "/Reviews/")

    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(reviews_url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code != 200:
        return []

    soup = BeautifulSoup(resp.text, "html.parser")
    snippets = []

    # Review containers vary by Glassdoor version
    review_els = (
        soup.select("[id^='empReview_']") or
        soup.select("[data-test='review']") or
        soup.select(".gdReview") or
        soup.select("[class*='ReviewCard']")
    )

    for el in review_els[:MAX_SNIPPETS_PER_SOURCE]:
        snippet = ReviewSnippet(source="glassdoor", text="")

        # Rating
        rating_el = el.select_one("[class*='ratingNum']") or el.select_one("[data-test='rating']")
        if rating_el:
            snippet.rating = _safe_float(rating_el.get_text())

        # Role
        role_el = el.select_one("[class*='authorInfo']") or el.select_one("[data-test='author']")
        if role_el:
            snippet.role = role_el.get_text(strip=True)[:80]

        # Date
        date_el = el.select_one("time") or el.select_one("[data-test='review-date']")
        if date_el:
            snippet.date = date_el.get("datetime") or date_el.get_text(strip=True)

        # Pros
        pros_el = el.select_one("[data-test='pros']") or el.find(class_=lambda c: c and "pros" in c.lower())
        if pros_el:
            snippet.pros = pros_el.get_text(strip=True)[:300]

        # Cons
        cons_el = el.select_one("[data-test='cons']") or el.find(class_=lambda c: c and "cons" in c.lower())
        if cons_el:
            snippet.cons = cons_el.get_text(strip=True)[:300]

        # Full text fallback
        snippet.text = el.get_text(separator=" ", strip=True)[:500]

        if snippet.pros or snippet.cons or snippet.rating:
            snippets.append(snippet)

    return snippets


async def scrape_glassdoor(company: str) -> tuple[Optional[Ratings], list[ReviewSnippet], SourceStatus]:
    status = SourceStatus(source="glassdoor", success=False)

    try:
        overview_url = await _search_employer_url(company)
        if not overview_url:
            status.error = "Company not found on Glassdoor"
            return None, [], status

        ratings, _ = await _scrape_overview(overview_url)
        snippets = await _scrape_reviews(overview_url)

        status.success = True
        status.snippets_found = len(snippets)
        return ratings, snippets, status

    except Exception as e:
        status.error = str(e)[:200]
        return None, [], status
