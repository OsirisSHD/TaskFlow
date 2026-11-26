
from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint

from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(50), nullable=False)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    __table_args__ = (
        UniqueConstraint("name", "user_id", name="unique_user_category"),
    )
