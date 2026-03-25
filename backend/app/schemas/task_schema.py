from pydantic import BaseModel, field_validator
from datetime import datetime
from typing import Optional, List
from app.models.task import PriorityEnum, StatusEnum


class TaskCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    priority: PriorityEnum = PriorityEnum.medium
    status: StatusEnum = StatusEnum.pending
    due_date: Optional[datetime] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Title cannot be empty")
        if len(v.strip()) > 500:
            raise ValueError("Title cannot exceed 500 characters")
        return v.strip()


class TaskUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    due_date: Optional[datetime] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v):
        if v is not None and not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip() if v else v


class TaskResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    priority: PriorityEnum
    status: StatusEnum
    due_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TaskHistoryResponse(BaseModel):
    id: int
    task_id: int
    action_type: str
    previous_state: Optional[dict]
    timestamp: datetime

    model_config = {"from_attributes": True}


class PaginatedTaskResponse(BaseModel):
    items: List[TaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class FeedbackCreateRequest(BaseModel):
    comment: str
    rating: int
    task_id: Optional[int] = None

    @field_validator("rating")
    @classmethod
    def rating_range(cls, v):
        if v < 1 or v > 5:
            raise ValueError("Rating must be between 1 and 5")
        return v

    @field_validator("comment")
    @classmethod
    def comment_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Comment cannot be empty")
        return v.strip()


class FeedbackResponse(BaseModel):
    id: int
    user_id: int
    task_id: Optional[int]
    comment: str
    rating: int
    created_at: datetime

    model_config = {"from_attributes": True}
