from pydantic import BaseModel, Field, ConfigDict


# Общие поля категории
class CategoryBase(BaseModel):
    name: str = Field(min_length=2, max_length=50)


# Схема создания категории
class CategoryCreate(CategoryBase):
    pass


# Схема редактирования категории
class CategoryUpdate(CategoryBase):
    pass


# Схема ответа сервера
class CategoryRead(CategoryBase):
    id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)
