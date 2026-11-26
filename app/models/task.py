
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from datetime import datetime
from enum import Enum as PyEnum

from app.database import Base


# Возможные статусы задачи
class TaskStatus(PyEnum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"


# Возможные приоритеты задачи
class TaskPriority(PyEnum):
    low = "low"
    medium = "medium"
    high = "high"


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    status = Column(
        Enum(TaskStatus),
        default=TaskStatus.pending,
        nullable=False
    )

    priority = Column(
        Enum(TaskPriority),
        default=TaskPriority.medium,
        nullable=False
    )

    due_date = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    category_id = Column(
        Integer,
        ForeignKey("categories.id"),
        nullable=True
    )
