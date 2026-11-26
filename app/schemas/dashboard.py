from pydantic import BaseModel

from app.schemas.task import TaskRead


class DashboardRead(BaseModel):
    total_tasks: int
    active_tasks: int
    completed_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    overdue_tasks: int
    completion_rate: float
    upcoming_tasks: list[TaskRead]
