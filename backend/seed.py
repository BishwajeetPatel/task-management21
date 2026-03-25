import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from datetime import datetime, timedelta
from app.core.database import SessionLocal
from app.models.user import User
from app.models.task import Task, PriorityEnum, StatusEnum
from app.models.task_history import TaskHistory, Feedback, ActionTypeEnum
from app.core.security import hash_password

def seed():
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == "demo@taskflow.com").first()
        if existing:
            print("Seed data already exists. Skipping.")
            return

        user = User(
            name="Demo User",
            email="demo@taskflow.com",
            password=hash_password("password123"),
            created_at=datetime.utcnow() - timedelta(days=30),
        )
        db.add(user)
        db.flush()

        tasks_data = [
            ("Set up CI/CD pipeline", "Configure GitHub Actions for automated testing and deployment", PriorityEnum.high, StatusEnum.completed, -20, -15),
            ("Write unit tests for auth module", "Cover all edge cases in JWT generation and validation", PriorityEnum.high, StatusEnum.completed, -18, -12),
            ("Design database schema", "Create ER diagram and normalize all tables", PriorityEnum.medium, StatusEnum.completed, -15, -10),
            ("Build REST API endpoints", "Implement CRUD operations for tasks and users", PriorityEnum.high, StatusEnum.completed, -12, -8),
            ("Implement token refresh logic", "Handle silent refresh and expired token scenarios", PriorityEnum.medium, StatusEnum.completed, -10, -6),
            ("Create React dashboard", "Build responsive dashboard with recharts visualizations", PriorityEnum.medium, StatusEnum.completed, -8, -4),
            ("Add form validation", "Client-side validation for all forms with error messages", PriorityEnum.low, StatusEnum.completed, -6, -3),
            ("Write API documentation", "Document all endpoints using OpenAPI/Swagger", PriorityEnum.medium, StatusEnum.pending, -5, None),
            ("Implement task filtering", "Add filter by priority, status, and date range", PriorityEnum.high, StatusEnum.pending, -4, None),
            ("Add pagination", "Backend and frontend pagination for task lists", PriorityEnum.medium, StatusEnum.pending, -3, None),
            ("Docker containerization", "Dockerfile and docker-compose for local dev and prod", PriorityEnum.low, StatusEnum.pending, -2, None),
            ("Performance optimization", "Analyze and optimize slow database queries", PriorityEnum.high, StatusEnum.pending, -1, None),
            ("Security audit", "Review JWT implementation and input sanitization", PriorityEnum.high, StatusEnum.archived, -25, -22),
            ("Setup Redis caching", "Cache analytics endpoints to reduce DB load", PriorityEnum.medium, StatusEnum.archived, -22, -20),
        ]

        priorities = [PriorityEnum.low, PriorityEnum.medium, PriorityEnum.high]

        for i, (title, desc, priority, status, created_offset, completed_offset) in enumerate(tasks_data):
            created_at = datetime.utcnow() + timedelta(days=created_offset)
            due_date = created_at + timedelta(days=7)

            task = Task(
                user_id=user.id,
                title=title,
                description=desc,
                priority=priority,
                status=status,
                due_date=due_date,
                created_at=created_at,
                updated_at=created_at,
            )
            db.add(task)
            db.flush()

            created_history = TaskHistory(
                task_id=task.id,
                action_type=ActionTypeEnum.created,
                previous_state=None,
                timestamp=created_at,
            )
            db.add(created_history)

            if status == StatusEnum.completed and completed_offset is not None:
                completed_at = datetime.utcnow() + timedelta(days=completed_offset)
                completed_history = TaskHistory(
                    task_id=task.id,
                    action_type=ActionTypeEnum.completed,
                    previous_state={"status": "Pending", "title": title},
                    timestamp=completed_at,
                )
                db.add(completed_history)
                task.updated_at = completed_at

            if status == StatusEnum.archived:
                archived_history = TaskHistory(
                    task_id=task.id,
                    action_type=ActionTypeEnum.archived,
                    previous_state={"status": "Pending", "title": title},
                    timestamp=created_at + timedelta(days=2),
                )
                db.add(archived_history)

        feedback1 = Feedback(
            user_id=user.id,
            task_id=None,
            comment="This task management system is great for keeping track of my work!",
            rating=5,
            created_at=datetime.utcnow() - timedelta(days=2),
        )
        feedback2 = Feedback(
            user_id=user.id,
            task_id=None,
            comment="The analytics dashboard is very helpful for measuring productivity.",
            rating=4,
            created_at=datetime.utcnow() - timedelta(days=1),
        )
        db.add(feedback1)
        db.add(feedback2)

        db.commit()
        print("Seed data created successfully!")
        print("Login with: demo@taskflow.com / password123")
    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
