from fastapi import Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User
from app.security import SECRET_KEY, ALGORITHM


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login",
    auto_error=False
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def get_current_user(
    request: Request,
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Не удалось подтвердить авторизацию",
        headers={"WWW-Authenticate": "Bearer"}
    )

    
    # Если токена нет в заголовке, получаем его из Cookie
    if not token:
        token = request.cookies.get("access_token")

        # Защита от CSRF
        if token and request.method not in ("GET", "HEAD", "OPTIONS"):
            origin = request.headers.get("origin")

            allowed_origins = {
                "http://127.0.0.1:8000",
                "http://localhost:8000"
            }

            if origin not in allowed_origins:
                raise HTTPException(
                    status_code=403,
                    detail="Запрос заблокирован защитой от CSRF"
                )


    if not token:
        raise credentials_exception

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload.get("sub"))

    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise credentials_exception

    return user


def get_current_admin(
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Недостаточно прав доступа"
        )

    return current_user