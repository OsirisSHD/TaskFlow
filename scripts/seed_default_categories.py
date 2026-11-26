from app.database import SessionLocal
from app.models import User, Task, Category
from app.services.categories import create_default_categories


def main():

    db = SessionLocal()

    try:
        users = db.query(User).all()

        for user in users:

            create_default_categories(
                db=db,
                user_id=user.id
            )

            print(f"Обработан аккаунт: {user.username}")

        db.commit()

        print()
        print("Стандартные категории успешно добавлены.")
        print(f"Обработано аккаунтов: {len(users)}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()