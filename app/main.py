from fastapi import Depends, HTTPException
from fastapi.responses import RedirectResponse

from app.dependencies import get_current_user, get_db, oauth2_scheme

from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.database import Base, engine
from app.models import User, Task, Category
from app.routers import auth, admin, tasks, categories, dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskFlow",
    description="Веб-приложение для управления личными задачами",
    version="1.0.0"
)

# Подключение статических файлов
BASE_DIR = Path(__file__).resolve().parent

app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static"
)

# Подключение шаблонов Jinja2
templates = Jinja2Templates(
    directory=BASE_DIR / "templates"
)

# Подключение маршрутизаторов
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(tasks.router)
app.include_router(categories.router)
app.include_router(dashboard.router)

# Главная страница
@app.get("/", include_in_schema=False)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.get("/register", include_in_schema=False)
def register_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="register.html"
    )


@app.get("/login", include_in_schema=False)
def login_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="login.html"
    )


def get_optional_user(
    request: Request,
    token: str | None = Depends(oauth2_scheme),
    db=Depends(get_db)
):
    try:
        return get_current_user(
            request=request,
            token=token,
            db=db
        )
    except HTTPException as error:
        if error.status_code == 401:
            return None
        raise


@app.get("/cabinet", include_in_schema=False)
def cabinet_page(
    request: Request,
    current_user: User | None = Depends(get_optional_user)
):
    if current_user is None:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={"user": current_user}
    )

@app.get("/cabinet/tasks", include_in_schema=False)
def tasks_page(
    request: Request,
    current_user: User | None = Depends(get_optional_user)
):
    if current_user is None:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    return templates.TemplateResponse(
        request=request,
        name="tasks.html",
        context={"user": current_user},
        headers={"Cache-Control": "no-store"}
    )

@app.get("/cabinet/categories", include_in_schema=False)
def categories_page(
    request: Request,
    current_user: User | None = Depends(get_optional_user)
):
    if current_user is None:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    return templates.TemplateResponse(
        request=request,
        name="categories.html",
        context={"user": current_user},
        headers={"Cache-Control": "no-store"}
    )

@app.get("/cabinet/admin", include_in_schema=False)
def admin_page(
    request: Request,
    current_user: User | None = Depends(get_optional_user)
):
    if current_user is None:
        return RedirectResponse(
            url="/login",
            status_code=303
        )

    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Недостаточно прав доступа"
        )

    return templates.TemplateResponse(
        request=request,
        name="admin.html",
        context={"user": current_user},
        headers={"Cache-Control": "no-store"}
    )   