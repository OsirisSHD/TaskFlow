from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.task import Task, TaskStatus, TaskPriority
from app.models.category import Category
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate


router = APIRouter(
    prefix="/tasks",
    tags=["Задачи"]
)


@router.post("/", response_model=TaskRead, status_code=201)
def create_task(
    task_data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Проверяем принадлежность категории пользователю
    if task_data.category_id is not None:
        category = db.query(Category).filter(
            Category.id == task_data.category_id,
            Category.user_id == current_user.id
        ).first()

        if category is None:
            raise HTTPException(
                status_code=404,
                detail="Категория не найдена"
            )

    # Создаём новую задачу
    new_task = Task(
        **task_data.model_dump(),
        user_id=current_user.id
    )

    db.add(new_task)
    db.commit()
    db.refresh(new_task)

    return new_task


@router.get("/", response_model=list[TaskRead])
def get_tasks(
    search: str | None = None,
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    category_id: int | None = None,
    sort_by: Literal[
        "due_date_asc",
        "due_date_desc",
        "created_at_asc",
        "created_at_desc"
    ] = "created_at_desc",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Получаем задачи текущего пользователя
    query = db.query(Task).filter(
        Task.user_id == current_user.id
    )

    # Поиск по названию
    if search:
        query = query.filter(
            Task.title.contains(search, autoescape=True)
        )

    # Фильтрация по статусу
    if status is not None:
        query = query.filter(Task.status == status)

    # Фильтрация по приоритету
    if priority is not None:
        query = query.filter(Task.priority == priority)

    # Фильтрация по категории
    if category_id is not None:
        query = query.filter(Task.category_id == category_id)

    # Сортировка задач
    if sort_by == "due_date_asc":
        query = query.order_by(
            Task.due_date.is_(None),
            Task.due_date.asc()
        )

    elif sort_by == "due_date_desc":
        query = query.order_by(
            Task.due_date.is_(None),
            Task.due_date.desc()
        )

    elif sort_by == "created_at_asc":
        query = query.order_by(Task.created_at.asc())

    else:
        query = query.order_by(Task.created_at.desc())

    return query.order_by(Task.id.asc()).all()


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Задача не найдена"
        )

    return task


@router.put("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ищем задачу текущего пользователя
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Задача не найдена"
        )

    # Проверяем принадлежность категории
    if task_data.category_id is not None:
        category = db.query(Category).filter(
            Category.id == task_data.category_id,
            Category.user_id == current_user.id
        ).first()

        if category is None:
            raise HTTPException(
                status_code=404,
                detail="Категория не найдена"
            )

    # Обновляем поля задачи
    for key, value in task_data.model_dump().items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)

    return task


@router.patch("/{task_id}/complete", response_model=TaskRead)
def complete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ищем задачу текущего пользователя
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Задача не найдена"
        )

    # Изменяем статус задачи
    task.status = TaskStatus.completed

    db.commit()
    db.refresh(task)

    return task



@router.delete("/{task_id}", status_code=204)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ищем задачу текущего пользователя
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.user_id == current_user.id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Задача не найдена"
        )

    # Удаляем задачу из базы данных
    db.delete(task)
    db.commit()
