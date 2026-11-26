from app.models.task import Task
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryRead, CategoryUpdate


router = APIRouter(
    prefix="/categories",
    tags=["Категории"]
)


@router.post("/", response_model=CategoryRead, status_code=201)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Проверяем, существует ли такая категория
    existing_category = db.query(Category).filter(
        Category.name == category_data.name,
        Category.user_id == current_user.id
    ).first()

    if existing_category is not None:
        raise HTTPException(
            status_code=409,
            detail="Категория с таким названием уже существует"
        )

    # Создаём новую категорию
    new_category = Category(
        name=category_data.name,
        user_id=current_user.id
    )

    db.add(new_category)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Не удалось сохранить категорию"
        )

    db.refresh(new_category)

    return new_category


@router.get("/", response_model=list[CategoryRead])
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    categories = db.query(Category).filter(
        Category.user_id == current_user.id
    ).order_by(Category.name).all()

    return categories


@router.put("/{category_id}", response_model=CategoryRead)
def update_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ищем категорию текущего пользователя
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Категория не найдена"
        )

    # Проверяем, занято ли новое название
    existing_category = db.query(Category).filter(
        Category.name == category_data.name,
        Category.user_id == current_user.id,
        Category.id != category_id
    ).first()

    if existing_category is not None:
        raise HTTPException(
            status_code=409,
            detail="Категория с таким названием уже существует"
        )

    # Обновляем название
    category.name = category_data.name

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Не удалось обновить категорию"
        )

    db.refresh(category)

    return category


@router.delete("/{category_id}", status_code=204)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Ищем категорию текущего пользователя
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id
    ).first()

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Категория не найдена"
        )

    # Убираем привязку задач к категории
    db.query(Task).filter(
        Task.category_id == category_id,
        Task.user_id == current_user.id
    ).update({"category_id": None})

    # Удаляем категорию
    db.delete(category)
    db.commit()
