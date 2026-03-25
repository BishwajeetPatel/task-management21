from sqlalchemy.orm import Session
from sqlalchemy import and_, desc, func
from typing import Optional, List, Tuple
from datetime import datetime
from app.models.task import Task, PriorityEnum, StatusEnum
from app.models.task_history import TaskHistory, ActionTypeEnum


class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, task_id: int, user_id: int) -> Optional[Task]:
        return (
            self.db.query(Task)
            .filter(and_(Task.id == task_id, Task.user_id == user_id))
            .first()
        )

    def get_all(
        self,
        user_id: int,
        priority: Optional[PriorityEnum] = None,
        status: Optional[StatusEnum] = None,
        due_date_from: Optional[datetime] = None,
        due_date_to: Optional[datetime] = None,
        page: int = 1,
        page_size: int = 10,
    ) -> Tuple[List[Task], int]:
        query = self.db.query(Task).filter(Task.user_id == user_id)

        if priority:
            query = query.filter(Task.priority == priority)
        if status:
            query = query.filter(Task.status == status)
        if due_date_from:
            query = query.filter(Task.due_date >= due_date_from)
        if due_date_to:
            query = query.filter(Task.due_date <= due_date_to)

        total = query.count()
        items = (
            query.order_by(desc(Task.created_at))
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )
        return items, total

    def create(self, user_id: int, title: str, description: Optional[str], priority: PriorityEnum, status: StatusEnum, due_date: Optional[datetime]) -> Task:
        task = Task(
            user_id=user_id,
            title=title,
            description=description,
            priority=priority,
            status=status,
            due_date=due_date,
        )
        self.db.add(task)
        self.db.flush()

        history = TaskHistory(
            task_id=task.id,
            action_type=ActionTypeEnum.created,
            previous_state=None,
        )
        self.db.add(history)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update(self, task: Task, updates: dict) -> Task:
        previous_state = {
            "title": task.title,
            "description": task.description,
            "priority": task.priority.value if task.priority else None,
            "status": task.status.value if task.status else None,
            "due_date": task.due_date.isoformat() if task.due_date else None,
        }

        action = ActionTypeEnum.updated
        if updates.get("status") == StatusEnum.completed:
            action = ActionTypeEnum.completed
        elif updates.get("status") == StatusEnum.archived:
            action = ActionTypeEnum.archived

        for key, value in updates.items():
            if value is not None:
                setattr(task, key, value)

        task.updated_at = datetime.utcnow()

        history = TaskHistory(
            task_id=task.id,
            action_type=action,
            previous_state=previous_state,
        )
        self.db.add(history)
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete(self, task: Task) -> None:
        previous_state = {
            "title": task.title,
            "description": task.description,
            "priority": task.priority.value if task.priority else None,
            "status": task.status.value if task.status else None,
            "due_date": task.due_date.isoformat() if task.due_date else None,
        }

        history = TaskHistory(
            task_id=task.id,
            action_type=ActionTypeEnum.deleted,
            previous_state=previous_state,
        )
        self.db.add(history)
        self.db.flush()
        self.db.delete(task)
        self.db.commit()

    def get_history(self, task_id: int, user_id: int) -> List[TaskHistory]:
        task = self.get_by_id(task_id, user_id)
        if not task:
            return []
        return (
            self.db.query(TaskHistory)
            .filter(TaskHistory.task_id == task_id)
            .order_by(desc(TaskHistory.timestamp))
            .all()
        )

    def get_all_for_analytics(self, user_id: int) -> List[Task]:
        return self.db.query(Task).filter(Task.user_id == user_id).all()
