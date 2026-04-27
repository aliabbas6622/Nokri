"""
Indeed Scraper
──────────────
Scrapes company ratings + review snippets from Indeed.
Indeed's review pages are more scraper-friendly than Glassdoor.

Strategy:
1. Hit indeed.com/cmp/{company-slug}/reviews directly.
2. Parse aggregate ratings from the page.
3. Extract individual review cards.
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
        "Accept-Encoding": "gzip, deflate, br",
    }


def _slugify(company: str) -> str:
    """Convert company name to Indeed slug format."""
    slug = re.sub(r"[^a-z0-9\s-]", "", company.lower())
    slug = re.sub(r"\s+", "-", slug.strip())
    return slug


def _safe_float(text: Optional[str]) -> Optional[float]:
    if not text:
        return None
    try:
        return round(float(re.sub(r"[^\d.]", "", text.strip())), 1)
    except (ValueError, AttributeError):
        return None


def _safe_int(text: Optional[str]) -> Optional[int]:
    if not text:
        return None
    try:
        return int(re.sub(r"[^\d]", "", text.strip()))
    except (ValueError, AttributeError):
        return None


async def _fetch_reviews_page(company: str) -> Optional[BeautifulSoup]:
    """Try direct slug URL, fall back to search if 404."""
    slug = _slugify(company)
    url = f"https://www.indeed.com/cmp/{slug}/reviews"

    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code == 200:
        return BeautifulSoup(resp.text, "html.parser")

    # Fallback: search Indeed companies
    search_url = f"https://www.indeed.com/companies/search?q={company.replace(' ', '+')}"
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(search_url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code != 200:
        return None

    soup = BeautifulSoup(resp.text, "html.parser")
    # Find first company link
    for a in soup.select("a[href*='/cmp/']"):
        href = a.get("href", "")
        if "/cmp/" in href and "/reviews" not in href:
            reviews_url = f"https://www.indeed.com{href}/reviews" if href.startswith("/") else f"{href}/reviews"
            async with httpx.AsyncClient(follow_redirects=True) as client:
                resp2 = await client.get(reviews_url, headers=_headers(), timeout=REQUEST_TIMEOUT)
            if resp2.status_code == 200:
                return BeautifulSoup(resp2.text, "html.parser")

    return None


def _parse_ratings(soup: BeautifulSoup) -> Ratings:
    ratings = Ratings()

    # Overall rating — appears in multiple places
    overall_el = (
        soup.select_one("[data-tn-component='cmpHeaderRating']") or
        soup.select_one(".cmp-OverallCompanyRating") or
        soup.select_one("[class*='overall'] [class*='rating']") or
        soup.find("span", class_=re.compile(r"rating", re.I))
    )
    if overall_el:
        ratings.overall = _safe_float(overall_el.get_text())

    # Review count
    count_el = soup.find(string=re.compile(r"\d[\d,]*\s+reviews?", re.I))
    if count_el:
        match = re.search(r"([\d,]+)", count_el)
        if match:
            ratings.review_count = _safe_int(match.group(1))

    # Sub-ratings — Indeed uses labeled bars
    label_map = {
        "Work-Life Balance": "work_life_balance",
        "Pay & Benefits": "salary",
        "Job Security": None,
        "Management": "management",
        "Culture": "culture",
    }

    for label, field in label_map.items():
        if not field:
            continue
        el = soup.find(string=re.compile(label, re.I))
        if el:
            parent = el.find_parent()
            if parent:
                rating_el = parent.find_next(string=re.compile(r"^\d\.\d$"))
                if rating_el:
                    val = _safe_float(str(rating_el))
                    if val:
                        setattr(ratings, field, val)

    return ratings


def _parse_snippets(soup: BeautifulSoup) -> list[ReviewSnippet]:
    snippets = []

    review_containers = (
        soup.select("[data-tn-component='review']") or
        soup.select(".cmp-Review") or
        soup.select("[class*='Review-']") or
        soup.select("div[itemprop='review']")
    )

    for el in review_containers[:MAX_SNIPPETS_PER_SOURCE]:
        snippet = ReviewSnippet(source="indeed", text="")

        # Rating
        rating_el = el.select_one("[class*='rating']") or el.select_one("[itemprop='ratingValue']")
        if rating_el:
            text = rating_el.get("content") or rating_el.get_text()
            snippet.rating = _safe_float(text)

        # Role/title
        role_el = (
            el.select_one("[class*='title']") or
            el.select_one("[data-tn-element='reviewAuthorRole']") or
            el.select_one("[itemprop='author']")
        )
        if role_el:
            snippet.role = role_el.get_text(strip=True)[:80]

        # Date
        date_el = el.select_one("time") or el.select_one("[itemprop='datePublished']")
        if date_el:
            snippet.date = date_el.get("datetime") or date_el.get_text(strip=True)

        # Pros
        pros_el = el.find(string=re.compile(r"^pros?$", re.I))
        if pros_el:
            pros_parent = pros_el.find_parent()
            if pros_parent:
                prose = pros_parent.find_next_sibling() or pros_parent.find_next("p")
                if prose:
                    snippet.pros = prose.get_text(strip=True)[:300]

        # Cons
        cons_el = el.find(string=re.compile(r"^cons?$", re.I))
        if cons_el:
            cons_parent = cons_el.find_parent()
            if cons_parent:
                prose = cons_parent.find_next_sibling() or cons_parent.find_next("p")
                if prose:
                    snippet.cons = prose.get_text(strip=True)[:300]

        snippet.text = el.get_text(separator=" ", strip=True)[:500]

        if snippet.rating or snippet.pros or snippet.cons:
            snippets.append(snippet)

    return snippets


async def scrape_indeed(company: str) -> tuple[Optional[Ratings], list[ReviewSnippet], SourceStatus]:
    status = SourceStatus(source="indeed", success=False)

    try:
        soup = await _fetch_reviews_page(company)
        if not soup:
            status.error = "Could not fetch Indeed reviews page"
            return None, [], status

        ratings = _parse_ratings(soup)
        snippets = _parse_snippets(soup)

        status.success = True
        status.snippets_found = len(snippets)
        return ratings, snippets, status

    except Exception as e:
        status.error = str(e)[:200]
        return None, [], status
