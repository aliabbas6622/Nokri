"""
Ratings Merger
──────────────
Merges Ratings objects from multiple sources into a single
unified Ratings object by averaging non-null fields.
"""

from typing import List, Optional
from .models import Ratings


def _avg(*values: Optional[float]) -> Optional[float]:
    """Average of non-None values, rounded to 1dp."""
    valid = [v for v in values if v is not None]
    if not valid:
        return None
    return round(sum(valid) / len(valid), 1)


def _first(*values: Optional[str]) -> Optional[str]:
    """Return first non-None string value."""
    return next((v for v in values if v is not None), None)


def _sum_counts(*values: Optional[int]) -> Optional[int]:
    """Sum non-None integer counts."""
    valid = [v for v in values if v is not None]
    return sum(valid) if valid else None


def merge_ratings(ratings_list: List[Optional[Ratings]]) -> Ratings:
    """
    Merge multiple Ratings objects from different sources.
    Numeric fields are averaged. String fields use first non-null.
    review_count is summed across sources.
    """
    valid = [r for r in ratings_list if r is not None]

    if not valid:
        return Ratings()

    if len(valid) == 1:
        return valid[0]

    return Ratings(
        overall=_avg(*[r.overall for r in valid]),
        culture=_avg(*[r.culture for r in valid]),
        salary=_avg(*[r.salary for r in valid]),
        management=_avg(*[r.management for r in valid]),
        work_life_balance=_avg(*[r.work_life_balance for r in valid]),
        interview_difficulty=_first(*[r.interview_difficulty for r in valid]),
        interview_experience=_first(*[r.interview_experience for r in valid]),
        recommend_to_friend=_avg(*[r.recommend_to_friend for r in valid]),
        review_count=_sum_counts(*[r.review_count for r in valid]),
    )
