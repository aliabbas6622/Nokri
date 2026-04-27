"""
Stage 2 — Structure Agent
──────────────────────────
Validates and cleans the StructuredCV coming out of the tailor agent.
Applies hard limits (bullet count, summary length, skills cap).
No LLM calls — pure Python post-processing.
"""

from models import StructuredCV


MAX_SKILLS = 16
MAX_BULLETS_PER_ROLE = 5
MIN_BULLETS_PER_ROLE = 3
MAX_PROJECTS = 3
MAX_SUMMARY_SENTENCES = 3


def _truncate_summary(summary: str) -> str:
    """Keep at most MAX_SUMMARY_SENTENCES sentences."""
    sentences = [s.strip() for s in summary.split(".") if s.strip()]
    return ". ".join(sentences[:MAX_SUMMARY_SENTENCES]) + "."


def _clean_bullet(bullet: str) -> str:
    """Ensure bullet doesn't start with dash/dot — renderer handles that."""
    return bullet.lstrip("-•*· ").strip()


def run_structure_agent(cv: StructuredCV) -> StructuredCV:
    """
    Returns a cleaned, validated StructuredCV.
    Mutates and returns the same object.
    """

    # 1. Truncate summary
    if cv.summary:
        cv.summary = _truncate_summary(cv.summary)

    # 2. Cap skills list
    cv.skills = cv.skills[:MAX_SKILLS]

    # 3. Clean and cap work experience bullets
    for exp in cv.work_experience:
        exp.bullets = [_clean_bullet(b) for b in exp.bullets if b.strip()]
        # Enforce min/max
        exp.bullets = exp.bullets[:MAX_BULLETS_PER_ROLE]
        while len(exp.bullets) < MIN_BULLETS_PER_ROLE:
            exp.bullets.append("Contributed to team goals and delivered results on schedule.")

    # 4. Cap projects
    cv.projects = cv.projects[:MAX_PROJECTS]

    # 5. Clean project tech stacks
    for proj in cv.projects:
        proj.tech_stack = [t.strip() for t in proj.tech_stack if t.strip()]

    # 6. Normalize end dates
    for exp in cv.work_experience:
        if not exp.end_date or exp.end_date.lower() in ("null", "none", ""):
            exp.end_date = "Present"

    return cv
