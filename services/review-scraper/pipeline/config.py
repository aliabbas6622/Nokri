import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env from nokri-tools root (three levels up from this file)
_root = Path(__file__).resolve().parent.parent.parent
load_dotenv(_root / ".env")

# Supabase — support both sets of env var names
# Optional: if not set, caching will be disabled
SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL") or ""
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY") or ""

# Cache TTL in seconds (24 hours)
CACHE_TTL_SECONDS = int(os.getenv("REVIEWS_CACHE_TTL", 86400))

# Max snippets to return per source
MAX_SNIPPETS_PER_SOURCE = int(os.getenv("MAX_SNIPPETS_PER_SOURCE", 5))

# Scraper timeouts
REQUEST_TIMEOUT = int(os.getenv("REQUEST_TIMEOUT", 15))

# Rotating user agents to reduce blocking
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:124.0) Gecko/20100101 Firefox/124.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15",
]

# Whether Supabase caching is configured
HAS_SUPABASE = bool(SUPABASE_URL and SUPABASE_SERVICE_KEY)
