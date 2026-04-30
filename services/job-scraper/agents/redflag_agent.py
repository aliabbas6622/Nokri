"""
Red Flag Agent Module (v1)
Analyzes JDs for potential issues using Gemini Flash.
"""

import json
import os
import sys
import asyncio
from typing import Optional
from pydantic import BaseModel, Field
import instructor
from litellm import completion
from .token_tracker import tracker

class RedFlagReport(BaseModel):
    unpaid_probation: bool = Field(..., description="True if any mention of unpaid probation or trial period")
    unpaid_probation_evidence: Optional[str] = Field(None, description="Evidence snippet for unpaid probation")

    fake_remote: bool = Field(..., description="True if job is listed as remote but has hidden office requirements")
    fake_remote_evidence: Optional[str] = Field(None, description="Evidence snippet for fake remote")

    vague_scope: bool = Field(..., description="True if roles/responsibilities are unclear or overly broad")
    vague_scope_evidence: Optional[str] = Field(None, description="Evidence snippet for vague scope")

    excessive_experience: bool = Field(..., description="True if experience requirements are unreasonable for the level")
    excessive_experience_evidence: Optional[str] = Field(None, description="Evidence snippet for excessive experience")

    unpaid_trial_task: bool = Field(..., description="True if the application process requires unpaid work/tasks")
    unpaid_trial_task_evidence: Optional[str] = Field(None, description="Evidence snippet for unpaid trial task")

    salary_hidden: bool = Field(..., description="True if salary information is not provided")

    overall_risk_score: int = Field(..., ge=0, le=100, description="0-100 score of how risky this job is")
    flags_count: int = Field(..., description="Total number of boolean flags set to True")

async def scan_jd(jd_text: str) -> Optional[RedFlagReport]:
    """Analyzes a job description for red flags."""

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        # Mock response if no API key
        return RedFlagReport(
            unpaid_probation=False,
            fake_remote=False,
            vague_scope=False,
            excessive_experience=False,
            unpaid_trial_task=False,
            salary_hidden=True,
            overall_risk_score=10,
            flags_count=1
        )

    client = instructor.from_litellm(completion)

    try:
        loop = asyncio.get_event_loop()

        def call_llm():
            return client.chat.completions.create(
                model="gemini/gemini-2.0-flash",
                response_model=RedFlagReport,
                messages=[{
                    "role": "system",
                    "content": "You are an expert HR auditor. Analyze the following job description for red flags."
                }, {
                    "role": "user",
                    "content": jd_text
                }]
            )

        result = await loop.run_in_executor(None, call_llm)
        tracker.log(500) # Estimate
        return result
    except Exception as e:
        print(f"Error in RedFlagAgent: {str(e)}", file=sys.stderr)
        return None
