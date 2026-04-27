import os
from dotenv import load_dotenv

load_dotenv()

# ─── AI Provider Configuration ────────────────────────────────────────────────
# Supports: auto | openai | anthropic | google | groq | openrouter
AI_PROVIDER = os.getenv("AI_PROVIDER", "auto").lower()

# ─── Auto Fallback: Groq ───────────────────────────────────────────────────────
GROQ_API_KEYS = [
    os.getenv("GROQ_API_1", "").strip(),
    os.getenv("GROQ_API_2", "").strip(),
]
GROQ_MODELS = [
    os.getenv("GROQ_MODEL_1", "qwen/qwen3-32b").strip(),
    os.getenv("GROQ_MODEL_2", "openai/gpt-oss-120b").strip(),
]

# ─── Auto Fallback: OpenRouter ─────────────────────────────────────────────────
OPENROUTER_API_KEYS = [
    os.getenv("OPENROUTER_1", "").strip(),
    os.getenv("OPENROUTER_2", "").strip(),
]
OPENROUTER_MODELS = [
    os.getenv("OPENROUTER_MODEL_1", "google/gemma-4-26b-a4b-it:free").strip(),
    os.getenv("OPENROUTER_MODEL_2", "minimax/minimax-m2.5:free").strip(),
]

# ─── Direct Provider Keys ──────────────────────────────────────────────────────
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "").strip()

# ─── Default Model ─────────────────────────────────────────────────────────────
DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

# ─── LiteLLM (for compatible endpoints) ───────────────────────────────────────
LITELLM_URL = os.getenv("LITELLM_URL", "http://localhost:8000/llm")

# ─── Port ──────────────────────────────────────────────────────────────────────
PORT = int(os.getenv("PORT", 8001))

# ─── Validation ────────────────────────────────────────────────────────────────
def get_available_groq_key() -> str | None:
    for key in GROQ_API_KEYS:
        if key:
            return key
    return None

def get_available_openrouter_key() -> str | None:
    for key in OPENROUTER_API_KEYS:
        if key:
            return key
    return None

def require_any_provider():
    errors = []
    if AI_PROVIDER == "groq" and not get_available_groq_key():
        errors.append("GROQ_API_KEY")
    if AI_PROVIDER == "openrouter" and not get_available_openrouter_key():
        errors.append("OPENROUTER_API_KEY")
    if AI_PROVIDER == "google" and not GEMINI_API_KEY:
        errors.append("GEMINI_API_KEY")
    if AI_PROVIDER == "anthropic" and not ANTHROPIC_API_KEY:
        errors.append("ANTHROPIC_API_KEY")
    if AI_PROVIDER == "auto":
        has_any = (get_available_groq_key() or get_available_openrouter_key() or GEMINI_API_KEY)
        if not has_any:
            errors.append("At least one AI provider key (Groq, OpenRouter, or Gemini)")
    if errors:
        raise EnvironmentError(f"Missing required env vars: {', '.join(errors)}. Add them to your .env file.")
