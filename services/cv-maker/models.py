from typing import Optional, List, Literal
from pydantic import BaseModel, Field


# ─── Input Models ────────────────────────────────────────────────────────────

class WorkExperience(BaseModel):
    company: str
    title: str
    start_date: str                     # e.g. "Jan 2022"
    end_date: Optional[str] = "Present"
    description: str                    # raw bullet points or paragraph


class Education(BaseModel):
    institution: str
    degree: str
    field: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    gpa: Optional[str] = None


class Project(BaseModel):
    name: str
    description: str
    url: Optional[str] = None
    tech_stack: Optional[List[str]] = []


class UserProfile(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    website: Optional[str] = None
    summary: Optional[str] = None           # raw summary; LLM will tailor it
    skills: List[str] = []
    work_experience: List[WorkExperience] = []
    education: List[Education] = []
    projects: List[Project] = []
    certifications: Optional[List[str]] = []
    languages: Optional[List[str]] = []


class JobObject(BaseModel):
    """Matches the output schema of /discover"""
    title: str
    company: str
    location: Optional[str] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    salary_currency: Optional[str] = None
    job_type: Optional[str] = None
    jd_text: str
    apply_url: Optional[str] = None
    date_posted: Optional[str] = None
    source: Optional[str] = None
    source_score: Optional[float] = None


class CVRequest(BaseModel):
    user_profile: UserProfile
    job: JobObject
    template: Literal["modern", "minimal", "classic"] = "modern"


# ─── Output Models ───────────────────────────────────────────────────────────

class TailoredWorkExperience(BaseModel):
    company: str
    title: str
    start_date: str
    end_date: str
    bullets: List[str] = Field(..., description="3-5 tailored achievement bullets")


class TailoredEducation(BaseModel):
    institution: str
    degree: str
    field: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    gpa: Optional[str] = None


class TailoredProject(BaseModel):
    name: str
    description: str
    url: Optional[str] = None
    tech_stack: List[str] = []


class StructuredCV(BaseModel):
    full_name: str
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    website: Optional[str] = None
    summary: str = Field(..., description="2-3 sentence tailored professional summary")
    skills: List[str] = Field(..., description="Reordered by relevance to job")
    work_experience: List[TailoredWorkExperience]
    education: List[TailoredEducation]
    projects: List[TailoredProject]
    certifications: List[str] = []
    languages: List[str] = []


class TokenUsage(BaseModel):
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    estimated_cost_usd: float = 0.0


class CVResponse(BaseModel):
    cv_json: StructuredCV
    pdf_base64: str             # base64-encoded PDF bytes, or HTML if WeasyPrint unavailable
    template_used: str
    token_usage: TokenUsage
