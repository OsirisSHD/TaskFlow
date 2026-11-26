
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime


# Схема регистрации пользователя
class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


# Схема ответа с данными пользователя
class UserRead(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Схема JWT-токена
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
