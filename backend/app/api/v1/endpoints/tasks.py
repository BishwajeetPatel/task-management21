from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.core.database import get_db
from app.core.security import get_current_user
from app.services.task_service import TaskService
from app.schemas.task_schema import (
    TaskCreateRequest, TaskUpdateRequest, TaskResponse,
    PaginatedTaskResponse, TaskHistoryResponse,
    FeedbackCreateRequest, FeedbackResponse,
)
from app.models.task import PriorityEnum, StatusEnum

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("", response_model=TaskResponse, status_code=201)
def create_task(
    request: TaskCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).create_task(current_user.id, request)


@router.get("", response_model=PaginatedTaskResponse)
def list_tasks(
    priority: Optional[PriorityEnum] = Query(None),
    status: Optional[StatusEnum] = Query(None),
    due_date_from: Optional[datetime] = Query(None),
    due_date_to: Optional[datetime] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).get_tasks(
        user_id=current_user.id,
        priority=priority,
        status=status,
        due_date_from=due_date_from,
        due_date_to=due_date_to,
        page=page,
        page_size=page_size,
    )


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).get_task(task_id, current_user.id)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    request: TaskUpdateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).update_task(task_id, current_user.id, request)


@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).delete_task(task_id, current_user.id)


@router.patch("/{task_id}/complete", response_model=TaskResponse)
def complete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).mark_completed(task_id, current_user.id)


@router.patch("/{task_id}/archive", response_model=TaskResponse)
def archive_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).archive_task(task_id, current_user.id)


@router.get("/{task_id}/history", response_model=list[TaskHistoryResponse])
def task_history(
    task_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).get_task_history(task_id, current_user.id)
