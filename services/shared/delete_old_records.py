"""
Delete old/expired records from Supabase company_reviews table.
Run with: python delete_old_records.py
"""
import httpx
import os

# Supabase project ref (from MCP URL)
PROJECT_REF = "gshwuykrawgdymfmrfes"
SERVICE_KEY = "sbp_a112eef9207c0bfdba7430e09d4f17b6ee7231a7"  # from MCP auth

BASE_URL = f"https://{PROJECT_REF}.supabase.co"

HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
}

TABLE = "company_reviews"


def count_records():
    """Count total and expired records."""
    url = f"{BASE_URL}/rest/v1/rpc/count_expired"
    # Fallback direct count
    url = f"{BASE_URL}/rest/v1/{TABLE}?select=id,expires_at&limit=1000"

    resp = httpx.get(url, headers=HEADERS, timeout=30)
    print(f"Status: {resp.status_code}")
    print(resp.text[:500])


def delete_expired():
    """Delete all expired records (expires_at < now())."""
    url = f"{BASE_URL}/rest/v1/{TABLE}?expires_at=lt.now()"

    resp = httpx.delete(url, headers=HEADERS, timeout=60)
    print(f"Delete expired status: {resp.status_code}")
    print(resp.text)


def delete_all():
    """Delete ALL records (nuclear option)."""
    confirm = input("This will DELETE ALL records from company_reviews. Type 'yes' to confirm: ")
    if confirm != "yes":
        print("Aborted")
        return

    url = f"{BASE_URL}/rest/v1/{TABLE}"

    resp = httpx.delete(url, headers=HEADERS, timeout=60)
    print(f"Delete all status: {resp.status_code}")
    print(resp.text)


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python delete_old_records.py [count|delete_expired|delete_all]")
        sys.exit(1)

    cmd = sys.argv[1]
    if cmd == "count":
        count_records()
    elif cmd == "delete_expired":
        delete_expired()
    elif cmd == "delete_all":
        delete_all()
    else:
        print(f"Unknown command: {cmd}")