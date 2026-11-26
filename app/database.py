
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Адрес нашей базы данных
DATABASE_URL = "sqlite:///./taskflow.db"

# Подключение к SQLite
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Создание сессий для работы с базой
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Базовый класс для моделей таблиц
Base = declarative_base()
