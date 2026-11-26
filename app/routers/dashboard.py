
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.task import Task, TaskStatus
from app.schemas.dashboard import DashboardRead


router = APIRouter(
    prefix="/dashboard",
    tags=["Статистика"]
)


@router.get("/", response_model=DashboardRead)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Получаем задачи текущего пользователя
    query = db.query(Task).filter(
        Task.user_id == current_user.id
    )

    # Общее количество задач
    total_tasks = query.count()

    # Выполненные задачи
    completed_tasks = query.filter(
        Task.status == TaskStatus.completed
    ).count()

    # Ожидающие выполнения
    pending_tasks = query.filter(
        Task.status == TaskStatus.pending
    ).count()

    # Задачи в процессе
    in_progress_tasks = query.filter(
        Task.status == TaskStatus.in_progress
    ).count()

    # Активные задачи
    active_tasks = pending_tasks + in_progress_tasks

    # Текущее местное время
    now = datetime.now()

    # Просроченные задачи
    overdue_tasks = query.filter(
        Task.status != TaskStatus.completed,
        Task.due_date.isnot(None),
        Task.due_date < now
    ).count()

    # Процент выполнения
    completion_rate = (
        round(completed_tasks / total_tasks * 100, 1)
        if total_tasks > 0 else 0.0
    )

    # Пять ближайших задач
    upcoming_tasks = query.filter(
        Task.status != TaskStatus.completed,
        Task.due_date.isnot(None),
        Task.due_date >= now
    ).order_by(
        Task.due_date.asc(),
        Task.id.asc()
    ).limit(5).all()

    return DashboardRead(
        total_tasks=total_tasks,
        active_tasks=active_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        in_progress_tasks=in_progress_tasks,
        overdue_tasks=overdue_tasks,
        completion_rate=completion_rate,
        upcoming_tasks=upcoming_tasks
    )
