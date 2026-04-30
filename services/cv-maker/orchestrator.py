"""
Orchestrator
────────────
Connects the 3-stage CV pipeline:

  Stage 1: Tailor Agent  — LLM tailors content to job
  Stage 2: Structure Agent — Validates + cleans CV data
  Stage 3: Render Agent  — Converts to PDF (3 templates)

Returns CVResponse ready to send back to the Next.js backend.
"""

import asyncio
from typing import AsyncGenerator
from models import UserProfile, JobObject, CVResponse, StructuredCV, TokenUsage
from tailor_agent import run_tailor_agent
from structure_agent import run_structure_agent
from render_agent import run_render_agent


async def run_cv_pipeline_streaming(
    user_profile: UserProfile,
    job: JobObject,
    template: str,
) -> AsyncGenerator[dict, None]:
    """
    Streaming version that yields progress events and final result.
    """
    token_usage = None

    # ── Stage 1: Tailor ──────────────────────────────────────────────────────
    yield {"stage": "analyzing", "status": "running", "message": "Analyzing job requirements..."}
    await asyncio.sleep(0.5)  # Brief UI pause

    yield {"stage": "analyzing", "status": "complete", "message": "Analyzing job requirements... done"}
    yield {"stage": "tailoring", "status": "running", "message": "Tailoring CV narrative to job..."}

    tailored_cv, token_usage = run_tailor_agent(user_profile, job)
    yield {"stage": "tailoring", "status": "complete", "message": "Tailoring CV narrative... done"}
    yield {"stage": "structuring", "status": "running", "message": "Structuring and validating content..."}

    # ── Stage 2: Structure ───────────────────────────────────────────────────
    structured_cv = run_structure_agent(tailored_cv)
    yield {"stage": "structuring", "status": "complete", "message": "Structuring and validating... done"}
    yield {"stage": "rendering", "status": "running", "message": "Rendering PDF..."}

    # ── Stage 3: Render ──────────────────────────────────────────────────────
    pdf_base64 = run_render_agent(structured_cv, template)
    yield {"stage": "rendering", "status": "complete", "message": "Rendering PDF... done"}

    # ── Final Result ──────────────────────────────────────────────────────────
    yield {
        "stage": "done",
        "status": "complete",
        "message": "CV generated successfully!",
        "cv_json": structured_cv.model_dump() if hasattr(structured_cv, 'model_dump') else structured_cv,
        "pdf_base64": pdf_base64,
        "template_used": template,
        "token_usage": token_usage.model_dump() if token_usage and hasattr(token_usage, 'model_dump') else token_usage,
    }


# Keep legacy function for backwards compatibility
async def run_cv_pipeline(
    user_profile: UserProfile,
    job: JobObject,
    template: str,
) -> CVResponse:

    result = None
    async for event in run_cv_pipeline_streaming(user_profile, job, template):
        if event.get("stage") == "done":
            result = CVResponse(
                cv_json=event["cv_json"],
                pdf_base64=event["pdf_base64"],
                template_used=event["template_used"],
                token_usage=event["token_usage"],
            )
    return result
