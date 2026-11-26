
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

from app.models.task import TaskStatus, TaskPriority


# Общие поля задачи
class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None
    status: TaskStatus = TaskStatus.pending
    priority: TaskPriority = TaskPriority.medium
    due_date: datetime | None = None
    category_id: int | None = Field(default=None, gt=0)


# Схема создания задачи
class TaskCreate(TaskBase):
    pass


# Схема редактирования задачи
class TaskUpdate(TaskBase):
    pass


# Схема отображения задачи
class TaskRead(TaskBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
