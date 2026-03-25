from pydantic import BaseModel
from typing import List, Optional, Dict


class DailyCompletion(BaseModel):
    date: str
    count: int


class PriorityDistribution(BaseModel):
    priority: str
    count: int


class AnalyticsResponse(BaseModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    archived_tasks: int
    completion_percentage: float
    tasks_completed_per_day: List[DailyCompletion]
    tasks_completed_per_week: List[DailyCompletion]
    tasks_completed_per_month: List[DailyCompletion]
    most_productive_day: Optional[str]
    average_completion_time_hours: Optional[float]
    priority_distribution: List[PriorityDistribution]
    productivity_score: float
    productivity_score_breakdown: dict
