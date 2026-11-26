from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_admin

from app.models.user import User
from app.models.task import Task, TaskStatus
from app.models.category import Category

from app.schemas.user import UserRead
from app.schemas.admin import AdminStats


router = APIRouter(
    prefix="/admin",
    tags=["Администрирование"]
)


@router.get("/users", response_model=list[UserRead])
def get_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    return db.query(User).all()


@router.get("/stats", response_model=AdminStats)
def get_admin_stats(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):

    total_users = db.query(User).count()

    total_admins = db.query(User).filter(
        User.role == "admin"
    ).count()

    regular_users = db.query(User).filter(
        User.role == "user"
    ).count()

    total_tasks = db.query(Task).count()

    completed_tasks = db.query(Task).filter(
        Task.status == TaskStatus.completed
    ).count()

    total_categories = db.query(Category).count()

    return AdminStats(
        total_users=total_users,
        total_admins=total_admins,
        regular_users=regular_users,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        total_categories=total_categories
    )