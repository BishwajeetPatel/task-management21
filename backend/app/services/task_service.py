from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.repositories.task_repository import TaskRepository
from app.repositories.feedback_repository import FeedbackRepository
from app.models.task import PriorityEnum, StatusEnum
from app.schemas.task_schema import (
    TaskCreateRequest, TaskUpdateRequest, TaskResponse,
    PaginatedTaskResponse, TaskHistoryResponse,
    FeedbackCreateRequest, FeedbackResponse,
)
import math


class TaskService:
    def __init__(self, db: Session):
        self.task_repo = TaskRepository(db)
        self.feedback_repo = FeedbackRepository(db)

    def create_task(self, user_id: int, request: TaskCreateRequest) -> TaskResponse:
        task = self.task_repo.create(
            user_id=user_id,
            title=request.title,
            description=request.description,
            priority=request.priority,
            status=request.status,
            due_date=request.due_date,
        )
        return TaskResponse.model_validate(task)

    def get_tasks(
        self,
        user_id: int,
        priority: Optional[PriorityEnum],
        status: Optional[StatusEnum],
        due_date_from: Optional[datetime],
        due_date_to: Optional[datetime],
        page: int,
        page_size: int,
    ) -> PaginatedTaskResponse:
        items, total = self.task_repo.get_all(
            user_id=user_id,
            priority=priority,
            status=status,
            due_date_from=due_date_from,
            due_date_to=due_date_to,
            page=page,
            page_size=page_size,
        )
        return PaginatedTaskResponse(
            items=[TaskResponse.model_validate(t) for t in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=math.ceil(total / page_size) if total > 0 else 0,
        )

    def get_task(self, task_id: int, user_id: int) -> TaskResponse:
        task = self.task_repo.get_by_id(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        return TaskResponse.model_validate(task)

    def update_task(self, task_id: int, user_id: int, request: TaskUpdateRequest) -> TaskResponse:
        task = self.task_repo.get_by_id(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        updates = request.model_dump(exclude_none=True)
        updated = self.task_repo.update(task, updates)
        return TaskResponse.model_validate(updated)

    def delete_task(self, task_id: int, user_id: int) -> dict:
        task = self.task_repo.get_by_id(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        self.task_repo.delete(task)
        return {"message": "Task deleted successfully"}

    def mark_completed(self, task_id: int, user_id: int) -> TaskResponse:
        task = self.task_repo.get_by_id(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        updated = self.task_repo.update(task, {"status": StatusEnum.completed})
        return TaskResponse.model_validate(updated)

    def archive_task(self, task_id: int, user_id: int) -> TaskResponse:
        task = self.task_repo.get_by_id(task_id, user_id)
        if not task:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        updated = self.task_repo.update(task, {"status": StatusEnum.archived})
        return TaskResponse.model_validate(updated)

    def get_task_history(self, task_id: int, user_id: int):
        history = self.task_repo.get_history(task_id, user_id)
        return [TaskHistoryResponse.model_validate(h) for h in history]

    def create_feedback(self, user_id: int, request: FeedbackCreateRequest) -> FeedbackResponse:
        feedback = self.feedback_repo.create(
            user_id=user_id,
            comment=request.comment,
            rating=request.rating,
            task_id=request.task_id,
        )
        return FeedbackResponse.model_validate(feedback)

    def get_user_feedbacks(self, user_id: int):
        feedbacks = self.feedback_repo.get_by_user(user_id)
        return [FeedbackResponse.model_validate(f) for f in feedbacks]
