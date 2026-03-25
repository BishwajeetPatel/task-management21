from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.services.analytics_service import AnalyticsService
from app.services.task_service import TaskService
from app.schemas.analytics_schema import AnalyticsResponse
from app.schemas.task_schema import FeedbackCreateRequest, FeedbackResponse

analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])
feedback_router = APIRouter(prefix="/feedback", tags=["Feedback"])


@analytics_router.get("", response_model=AnalyticsResponse)
def get_analytics(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return AnalyticsService(db).get_analytics(current_user.id)


@feedback_router.post("", response_model=FeedbackResponse, status_code=201)
def create_feedback(
    request: FeedbackCreateRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).create_feedback(current_user.id, request)


@feedback_router.get("", response_model=list[FeedbackResponse])
def list_feedback(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return TaskService(db).get_user_feedbacks(current_user.id)
