"""
Orchestrator
────────────
Connects the 3-stage CV pipeline:

  Stage 1: Tailor Agent  — LLM tailors content to job
  Stage 2: Structure Agent — Validates + cleans CV data
  Stage 3: Render Agent  — Converts to PDF (3 templates)

Returns CVResponse ready to send back to the Next.js backend.
"""

from models import UserProfile, JobObject, CVResponse, StructuredCV, TokenUsage
from tailor_agent import run_tailor_agent
from structure_agent import run_structure_agent
from render_agent import run_render_agent


async def run_cv_pipeline(
    user_profile: UserProfile,
    job: JobObject,
    template: str,
) -> CVResponse:

    # ── Stage 1: Tailor ──────────────────────────────────────────────────────
    tailored_cv, token_usage = run_tailor_agent(user_profile, job)

    # ── Stage 2: Structure ───────────────────────────────────────────────────
    structured_cv = run_structure_agent(tailored_cv)

    # ── Stage 3: Render ──────────────────────────────────────────────────────
    pdf_base64 = run_render_agent(structured_cv, template)

    return CVResponse(
        cv_json=structured_cv,
        pdf_base64=pdf_base64,
        template_used=template,
        token_usage=token_usage,
    )
