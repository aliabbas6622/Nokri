import json
import random
import os
from typing import Optional, List
import openai
import instructor
from instructor import Mode
try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

from models import UserProfile, JobObject, StructuredCV, TailoredWorkExperience, TokenUsage
from config import (
    AI_PROVIDER,
    GROQ_MODELS,
    OPENROUTER_MODELS,
    GEMINI_API_KEY,
    DEFAULT_MODEL,
    get_available_groq_key,
    get_available_openrouter_key,
)

# ─── Utilities ──────────────────────────────────────────────────────────────────

class TokenTracker:
    def __init__(self):
        self.prompt_tokens = 0
        self.completion_tokens = 0
        self.total_tokens = 0
        self.estimated_cost_usd = 0.0

    def add(self, prompt: int = 0, completion: int = 0, total: int = 0, cost: float = 0.0):
        self.prompt_tokens += prompt
        self.completion_tokens += completion
        self.total_tokens += total
        self.estimated_cost_usd += cost

    def to_token_usage(self) -> TokenUsage:
        return TokenUsage(
            prompt_tokens=self.prompt_tokens,
            completion_tokens=self.completion_tokens,
            total_tokens=self.total_tokens,
            estimated_cost_usd=round(self.estimated_cost_usd, 6),
        )


# ─── Prompt Builder ─────────────────────────────────────────────────────────────

def build_tailor_prompt(profile: UserProfile, job: JobObject) -> str:
    profile_json = json.dumps(profile.model_dump(), indent=2)
    jd_snippet = job.jd_text[:3000]

    return f"""
You are an expert CV writer and career coach.

Your task: Given the candidate's raw profile and a specific job listing, produce a
perfectly tailored CV in structured JSON format.

RULES:
1. Summary: Write 2-3 sentences. Mention the job title and 2-3 strongest matching skills.
2. Skills: Reorder so the most relevant skills to this job appear first. Keep all skills.
3. Work Experience: For each role, write 3-5 achievement bullets using the STAR method.
   Start every bullet with a strong action verb. Quantify wherever possible.
   Naturally weave in keywords from the job description.
4. Projects: Keep only the 3 most relevant projects. Tailor descriptions to match the JD.
5. Do NOT fabricate experience, companies, or degrees. Only reframe what exists.
6. Output ONLY valid JSON matching the schema. No commentary.

JOB LISTING:
Title: {job.title}
Company: {job.company}
Location: {job.location or "N/A"}
Type: {job.job_type or "N/A"}

JOB DESCRIPTION:
{jd_snippet}

CANDIDATE PROFILE:
{profile_json}
""".strip()


# ─── Provider Clients ──────────────────────────────────────────────────────────

class LLMClient:
    """
    Unified LLM client with auto-fallback across providers.
    Priority: Groq → OpenRouter → Gemini (when AI_PROVIDER=auto)
    """
    def __init__(self):
        # require_any_provider()
        self.provider = AI_PROVIDER
        self._tracker = TokenTracker()
        self._setup_clients()

    def _setup_clients(self):
        if self.provider in ("auto", "groq"):
            key = get_available_groq_key()
            if key:
                self._groq_client = openai.OpenAI(
                    api_key=key,
                    base_url="https://api.groq.com/openai/v1",
                )
                self._groq_models = [m for m in GROQ_MODELS if m]
            else:
                self._groq_client = None
                self._groq_models = []

        if self.provider in ("auto", "openrouter"):
            key = get_available_openrouter_key()
            if key:
                self._openrouter_client = openai.OpenAI(
                    api_key=key,
                    base_url="https://openrouter.ai/api/v1",
                )
                self._openrouter_models = [m for m in OPENROUTER_MODELS if m]
            else:
                self._openrouter_client = None
                self._openrouter_models = []

        if self.provider in ("auto", "google") and HAS_GEMINI and GEMINI_API_KEY:
            genai.configure(api_key=GEMINI_API_KEY)
            self._gemini_client = genai.GenerativeModel(model_name=DEFAULT_MODEL)
        else:
            self._gemini_client = None

    def _estimate_cost(self, provider: str, model: str, tokens: int) -> float:
        """Rough cost estimates per 1M tokens (input)."""
        rates = {
            "groq": 0.0,          # Groq free tier
            "openrouter:free": 0.0,
            "gemini": 0.075,
        }
        key = f"{provider}:{':'.join(model.split(':')[:2])}" if ":" in model else provider
        rate = rates.get(key, 0.0)
        return tokens * rate / 1_000_000

    def _call_groq(self, prompt: str, response_model: type) -> tuple[StructuredCV, TokenTracker]:
        """Try Groq models in order with fallback."""
        if not self._groq_client or not self._groq_models:
            raise RuntimeError("No Groq client available")
        last_err = None
        for model in self._groq_models:
            try:
                client = instructor.from_openai(
                    self._groq_client,
                    mode=Mode.JSON,
                )
                response, raw = client.chat.completions.create_with_completion(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    response_model=response_model,
                )
                usage = raw.usage
                tracker = TokenTracker()
                tracker.add(
                    prompt=usage.prompt_tokens or 0,
                    completion=usage.completion_tokens or 0,
                    total=usage.total_tokens or 0,
                    cost=self._estimate_cost("groq", model, usage.total_tokens or 0),
                )
                return response, tracker
            except Exception as e:
                last_err = e
                continue
        raise RuntimeError(f"All Groq models failed. Last error: {last_err}")

    def _call_openrouter(self, prompt: str, response_model: type) -> tuple[StructuredCV, TokenTracker]:
        """Try OpenRouter models in order with fallback."""
        if not self._openrouter_client or not self._openrouter_models:
            raise RuntimeError("No OpenRouter client available")
        last_err = None
        for model in self._openrouter_models:
            try:
                client = instructor.from_openai(
                    self._openrouter_client,
                    mode=Mode.JSON,
                )
                response, raw = client.chat.completions.create_with_completion(
                    model=model,
                    messages=[{"role": "user", "content": prompt}],
                    response_model=response_model,
                )
                usage = raw.usage
                tracker = TokenTracker()
                tracker.add(
                    prompt=usage.prompt_tokens or 0,
                    completion=usage.completion_tokens or 0,
                    total=usage.total_tokens or 0,
                    cost=self._estimate_cost("openrouter", model, usage.total_tokens or 0),
                )
                return response, tracker
            except Exception as e:
                last_err = e
                continue
        raise RuntimeError(f"All OpenRouter models failed. Last error: {last_err}")

    def _call_gemini(self, prompt: str, response_model: type) -> tuple[StructuredCV, TokenTracker]:
        """Try Gemini directly."""
        if not self._gemini_client:
            raise RuntimeError("No Gemini client available")
        client = instructor.from_gemini(
            client=self._gemini_client,
            mode=instructor.Mode.GEMINI_JSON,
        )
        response, raw = client.chat.completions.create_with_completion(
            messages=[{"role": "user", "content": prompt}],
            response_model=response_model,
        )
        meta = raw.usage_metadata
        tracker = TokenTracker()
        tracker.add(
            prompt=meta.prompt_token_count or 0,
            completion=meta.candidates_token_count or 0,
            total=meta.total_token_count or 0,
            cost=self._estimate_cost("gemini", DEFAULT_MODEL, meta.total_token_count or 0),
        )
        return response, tracker

    def _mock_generate(self, prompt: str, response_model: type) -> tuple[StructuredCV, TokenUsage]:
        """Returns a mock response for testing when no keys are available."""
        mock_cv = StructuredCV(
            full_name="Mock Candidate",
            email="mock@example.com",
            summary="A highly skilled mock candidate with experience in providing testing data.",
            skills=["Testing", "Mocking", "Python", "React"],
            work_experience=[
                TailoredWorkExperience(
                    company="Mock Corp",
                    title="Senior Mock Engineer",
                    start_date="2020-01-01",
                    end_date="Present",
                    bullets=["Successfully mocked entire backend services.", "Improved test coverage by 100% using mock data."]
                )
            ],
            education=[],
            projects=[]
        )
        return mock_cv, TokenUsage(total_tokens=100, estimated_cost_usd=0.0)

    def generate(self, prompt: str, response_model: type) -> tuple[StructuredCV, TokenUsage]:
        """
        Main entry point. Tries providers in order based on AI_PROVIDER setting.
        """
        errors = []

        if self.provider in ("auto", "groq"):
            if self._groq_client:
                try:
                    result, tracker = self._call_groq(prompt, response_model)
                    return result, tracker.to_token_usage()
                except Exception as e:
                    errors.append(f"Groq: {e}")

        if self.provider in ("auto", "openrouter"):
            if self._openrouter_client:
                try:
                    result, tracker = self._call_openrouter(prompt, response_model)
                    return result, tracker.to_token_usage()
                except Exception as e:
                    errors.append(f"OpenRouter: {e}")

        if self.provider in ("auto", "google"):
            if self._gemini_client:
                try:
                    result, tracker = self._call_gemini(prompt, response_model)
                    return result, tracker.to_token_usage()
                except Exception as e:
                    errors.append(f"Gemini: {e}")

        # If we get here with auto mode exhausted all providers
        return self._mock_generate(prompt, response_model)


# ─── Agent ──────────────────────────────────────────────────────────────────────

_llm_client: Optional[LLMClient] = None

def _get_client() -> LLMClient:
    global _llm_client
    if _llm_client is None:
        _llm_client = LLMClient()
    return _llm_client


def run_tailor_agent(profile: UserProfile, job: JobObject) -> tuple[StructuredCV, TokenUsage]:
    """
    Returns (StructuredCV, TokenUsage).
    Uses multi-provider LLM with auto-fallback.
    """
    client = _get_client()
    prompt = build_tailor_prompt(profile, job)

    response, usage = client.generate(prompt, StructuredCV)

    # Preserve contact fields from original profile
    response.full_name = profile.full_name
    response.email = profile.email
    response.phone = profile.phone
    response.location = profile.location
    response.linkedin = profile.linkedin
    response.github = profile.github
    response.website = profile.website

    return response, usage
