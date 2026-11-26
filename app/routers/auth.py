from app.services.categories import create_default_categories
from fastapi import Request, Response
from app.security import ACCESS_TOKEN_EXPIRE_MINUTES

from app.dependencies import get_current_user

from fastapi.security import OAuth2PasswordRequestForm
from app.schemas.user import Token
from app.security import verify_password, create_access_token


from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.dependencies import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserRead
from app.security import hash_password


router = APIRouter(
    prefix="/auth",
    tags=["Авторизация"]
)


@router.post("/register", response_model=UserRead, status_code=201)
def register(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        (User.username == user.username) |
        (User.email == user.email)
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Пользователь с таким именем или почтой уже существует"
        )

    if len(user.password.encode("utf-8")) > 72:
        raise HTTPException(
            status_code=422,
            detail="Пароль не должен превышать 72 байта"
        )

    new_user = User(
        username=user.username,
        email=user.email,
        password_hash=hash_password(user.password)
    )

    db.add(new_user)

    try:
        db.flush()

        create_default_categories(
            db=db,
            user_id=new_user.id
        )

        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Не удалось создать аккаунт: конфликт данных"
        )

    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=Token)
def login(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.username == form_data.username
    ).first()

    if (
        not user
        or len(form_data.password.encode("utf-8")) > 72
        or not verify_password(form_data.password, user.password_hash)
    ):
        raise HTTPException(
            status_code=401,
            detail="Неверное имя пользователя или пароль",
            headers={"WWW-Authenticate": "Bearer"}
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    # Сохранение JWT-токена в Cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=UserRead)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user


@router.post("/logout")
def logout(request: Request, response: Response):
    allowed_origins = {
        "http://127.0.0.1:8000",
        "http://localhost:8000"
    }

    if request.headers.get("origin") not in allowed_origins:
        raise HTTPException(
            status_code=403,
            detail="Запрос заблокирован защитой от CSRF"
        )

    response.delete_cookie(
        key="access_token",
        path="/"
    )

    return {
        "message": "Вы успешно вышли из аккаунта"
    }