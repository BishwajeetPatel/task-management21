from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.task_history import Feedback


class FeedbackRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, comment: str, rating: int, task_id: Optional[int] = None) -> Feedback:
        feedback = Feedback(user_id=user_id, comment=comment, rating=rating, task_id=task_id)
        self.db.add(feedback)
        self.db.commit()
        self.db.refresh(feedback)
        return feedback

    def get_by_user(self, user_id: int) -> List[Feedback]:
        return self.db.query(Feedback).filter(Feedback.user_id == user_id).all()
