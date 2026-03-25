from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from datetime import datetime, timedelta
from collections import defaultdict
from typing import List
from app.repositories.task_repository import TaskRepository
from app.models.task import Task, StatusEnum, PriorityEnum
from app.models.task_history import TaskHistory, ActionTypeEnum
from app.schemas.analytics_schema import AnalyticsResponse, DailyCompletion, PriorityDistribution


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db
        self.task_repo = TaskRepository(db)

    def get_analytics(self, user_id: int) -> AnalyticsResponse:
        tasks = self.task_repo.get_all_for_analytics(user_id)

        total = len(tasks)
        completed = [t for t in tasks if t.status == StatusEnum.completed]
        pending = [t for t in tasks if t.status == StatusEnum.pending]
        archived = [t for t in tasks if t.status == StatusEnum.archived]

        completion_pct = round((len(completed) / total * 100), 2) if total > 0 else 0.0

        completed_histories = (
            self.db.query(TaskHistory)
            .join(Task, Task.id == TaskHistory.task_id)
            .filter(
                Task.user_id == user_id,
                TaskHistory.action_type == ActionTypeEnum.completed,
            )
            .all()
        )

        per_day = self._group_by_period(completed_histories, "day")
        per_week = self._group_by_period(completed_histories, "week")
        per_month = self._group_by_period(completed_histories, "month")

        most_productive_day = self._most_productive_day(completed_histories)

        avg_completion = self._average_completion_time(user_id, completed)

        priority_dist = self._priority_distribution(tasks)

        productivity_score, breakdown = self._productivity_score(
            total=total,
            completed=len(completed),
            completion_pct=completion_pct,
            avg_completion_hours=avg_completion,
            completed_on_time=self._completed_on_time(completed),
            high_priority_completed=sum(1 for t in completed if t.priority == PriorityEnum.high),
            high_priority_total=sum(1 for t in tasks if t.priority == PriorityEnum.high),
        )

        return AnalyticsResponse(
            total_tasks=total,
            completed_tasks=len(completed),
            pending_tasks=len(pending),
            archived_tasks=len(archived),
            completion_percentage=completion_pct,
            tasks_completed_per_day=per_day,
            tasks_completed_per_week=per_week,
            tasks_completed_per_month=per_month,
            most_productive_day=most_productive_day,
            average_completion_time_hours=avg_completion,
            priority_distribution=priority_dist,
            productivity_score=productivity_score,
            productivity_score_breakdown=breakdown,
        )

    def _group_by_period(self, histories: List[TaskHistory], period: str) -> List[DailyCompletion]:
        counts = defaultdict(int)
        for h in histories:
            ts = h.timestamp
            if period == "day":
                key = ts.strftime("%Y-%m-%d")
            elif period == "week":
                key = f"{ts.year}-W{ts.strftime('%W')}"
            else:
                key = ts.strftime("%Y-%m")
            counts[key] += 1
        return [DailyCompletion(date=k, count=v) for k, v in sorted(counts.items())]

    def _most_productive_day(self, histories: List[TaskHistory]) -> str:
        if not histories:
            return None
        counts = defaultdict(int)
        for h in histories:
            day = h.timestamp.strftime("%A")
            counts[day] += 1
        return max(counts, key=counts.get)

    def _average_completion_time(self, user_id: int, completed_tasks: List[Task]) -> float:
        if not completed_tasks:
            return None
        total_hours = 0
        valid = 0
        for task in completed_tasks:
            created = task.created_at
            history = (
                self.db.query(TaskHistory)
                .filter(
                    TaskHistory.task_id == task.id,
                    TaskHistory.action_type == ActionTypeEnum.completed,
                )
                .order_by(TaskHistory.timestamp.desc())
                .first()
            )
            if history:
                diff = (history.timestamp - created).total_seconds() / 3600
                if diff >= 0:
                    total_hours += diff
                    valid += 1
        return round(total_hours / valid, 2) if valid > 0 else None

    def _priority_distribution(self, tasks: List[Task]) -> List[PriorityDistribution]:
        counts = defaultdict(int)
        for task in tasks:
            counts[task.priority.value] += 1
        return [PriorityDistribution(priority=k, count=v) for k, v in counts.items()]

    def _completed_on_time(self, completed_tasks: List[Task]) -> int:
        count = 0
        for task in completed_tasks:
            if task.due_date:
                history = (
                    self.db.query(TaskHistory)
                    .filter(
                        TaskHistory.task_id == task.id,
                        TaskHistory.action_type == ActionTypeEnum.completed,
                    )
                    .order_by(TaskHistory.timestamp.desc())
                    .first()
                )
                if history and history.timestamp <= task.due_date:
                    count += 1
        return count

    def _productivity_score(
        self,
        total: int,
        completed: int,
        completion_pct: float,
        avg_completion_hours: float,
        completed_on_time: int,
        high_priority_completed: int,
        high_priority_total: int,
    ) -> tuple:
        score = 0.0

        completion_score = (completion_pct / 100) * 40
        score += completion_score

        speed_score = 0.0
        if avg_completion_hours is not None and avg_completion_hours > 0:
            if avg_completion_hours <= 24:
                speed_score = 25.0
            elif avg_completion_hours <= 72:
                speed_score = 18.0
            elif avg_completion_hours <= 168:
                speed_score = 10.0
            else:
                speed_score = 5.0
        score += speed_score

        on_time_score = 0.0
        tasks_with_due = completed_on_time
        if completed > 0:
            on_time_ratio = tasks_with_due / completed
            on_time_score = on_time_ratio * 20
        score += on_time_score

        priority_score = 0.0
        if high_priority_total > 0:
            priority_score = (high_priority_completed / high_priority_total) * 15
        score += priority_score

        breakdown = {
            "completion_score": round(completion_score, 2),
            "speed_score": round(speed_score, 2),
            "on_time_score": round(on_time_score, 2),
            "high_priority_score": round(priority_score, 2),
            "formula": "score = (completion% * 0.4) + speed_score(25/18/10/5) + (on_time_ratio * 20) + (high_priority_ratio * 15), max=100",
        }

        return round(min(score, 100.0), 2), breakdown
