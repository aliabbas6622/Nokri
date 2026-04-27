"""
Blind Scraper
─────────────
Scrapes company reviews from Teamblind.com.
Blind is more candid than Glassdoor — anonymous verified employees.

Strategy:
1. Search teamblind.com/company/{slug}
2. Parse overall rating + review cards.

Note: Blind requires JavaScript for full rendering.
We attempt httpx first, fall back to Playwright if needed.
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
        "Referer": "https://www.teamblind.com/",
    }


def _slugify(company: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9\s-]", "", company)
    slug = re.sub(r"\s+", "-", slug.strip())
    return slug


def _safe_float(text: Optional[str]) -> Optional[float]:
    if not text:
        return None
    try:
        return round(float(re.sub(r"[^\d.]", "", text.strip())), 1)
    except (ValueError, AttributeError):
        return None


async def _fetch_blind_page(company: str) -> Optional[BeautifulSoup]:
    slug = _slugify(company)
    url = f"https://www.teamblind.com/company/{slug}"

    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(url, headers=_headers(), timeout=REQUEST_TIMEOUT)

    if resp.status_code == 200 and len(resp.text) > 1000:
        return BeautifulSoup(resp.text, "html.parser")

    # Try Playwright for JS-heavy pages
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


def _parse_ratings(soup: BeautifulSoup) -> Ratings:
    ratings = Ratings()

    # Overall rating
    rating_el = (
        soup.select_one("[class*='rating']") or
        soup.select_one("[class*='score']") or
        soup.find("span", string=re.compile(r"^\d\.\d$"))
    )
    if rating_el:
        ratings.overall = _safe_float(rating_el.get_text())

    # Blind shows: Work-Life Balance, Compensation, Culture, Management
    label_map = {
        "work.life": "work_life_balance",
        "compensation": "salary",
        "culture": "culture",
        "management": "management",
    }

    for keyword, field in label_map.items():
        el = soup.find(string=re.compile(keyword, re.I))
        if el:
            parent = el.find_parent()
            if parent:
                next_el = parent.find_next(string=re.compile(r"^\d\.\d$"))
                if next_el:
                    val = _safe_float(str(next_el))
                    if val:
                        setattr(ratings, field, val)

    return ratings


def _parse_snippets(soup: BeautifulSoup) -> list[ReviewSnippet]:
    snippets = []

    # Blind review cards
    review_els = (
        soup.select("[class*='reviewCard']") or
        soup.select("[class*='review-card']") or
        soup.select("article[class*='review']") or
        soup.select("[data-testid*='review']")
    )

    for el in review_els[:MAX_SNIPPETS_PER_SOURCE]:
        snippet = ReviewSnippet(source="blind", text="")

        # Rating
        rating_el = el.select_one("[class*='rating']") or el.select_one("[class*='score']")
        if rating_el:
            snippet.rating = _safe_float(rating_el.get_text())

        # Role — Blind shows job title
        role_el = el.select_one("[class*='title']") or el.select_one("[class*='role']")
        if role_el:
            snippet.role = role_el.get_text(strip=True)[:80]

        # Date
        date_el = el.select_one("time") or el.select_one("[class*='date']")
        if date_el:
            snippet.date = date_el.get("datetime") or date_el.get_text(strip=True)

        # Pros/Cons
        pros_el = el.find(string=re.compile(r"^pros?$", re.I))
        if pros_el:
            nxt = pros_el.find_parent()
            if nxt:
                nxt = nxt.find_next_sibling() or nxt.find_next("p")
                if nxt:
                    snippet.pros = nxt.get_text(strip=True)[:300]

        cons_el = el.find(string=re.compile(r"^cons?$", re.I))
        if cons_el:
            nxt = cons_el.find_parent()
            if nxt:
                nxt = nxt.find_next_sibling() or nxt.find_next("p")
                if nxt:
                    snippet.cons = nxt.get_text(strip=True)[:300]

        snippet.text = el.get_text(separator=" ", strip=True)[:500]

        if snippet.text or snippet.rating:
            snippets.append(snippet)

    return snippets


async def scrape_blind(company: str) -> tuple[Optional[Ratings], list[ReviewSnippet], SourceStatus]:
    status = SourceStatus(source="blind", success=False)

    try:
        soup = await _fetch_blind_page(company)
        if not soup:
            status.error = "Could not fetch Blind page"
            return None, [], status

        ratings = _parse_ratings(soup)
        snippets = _parse_snippets(soup)

        status.success = True
        status.snippets_found = len(snippets)
        return ratings, snippets, status

    except Exception as e:
        status.error = str(e)[:200]
        return None, [], status
