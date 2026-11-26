from sqlalchemy.orm import Session

from app.models.category import Category


DEFAULT_CATEGORIES = (
    "Университет",
    "Работа",
    "Личное",
    "Дом",
    "Саморазвитие",
    "Спорт",
    "Другое"
)


def create_default_categories(db: Session, user_id: int):

    existing_categories = db.query(Category.name).filter(
        Category.user_id == user_id
    ).all()

    existing_names = {
        category.name for category in existing_categories
    }

    for name in DEFAULT_CATEGORIES:

        if name not in existing_names:

            category = Category(
                name=name,
                user_id=user_id
            )

            db.add(category)