
<p align="center">
  <img src="app/static/images/logo.svg" alt="TaskFlow" width="240">
</p>

<h1 align="center">TaskFlow</h1>

<p align="center">
  Веб-приложение для управления личными задачами
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Version-1.0.0-635BDF" alt="Version">
</p>

---

## О проекте

TaskFlow — веб-приложение для планирования,
организации и управления личными задачами.

Приложение позволяет создавать задачи, устанавливать
приоритеты и сроки выполнения, распределять задачи
по категориям и отслеживать личную продуктивность.

Проект разработан в рамках курсовой работы
по дисциплине «Веб программирование».

## Функциональные возможности

### Пользователь

- Регистрация и авторизация.
- Создание, просмотр, редактирование и удаление задач.
- Управление статусами и приоритетами задач.
- Установка сроков выполнения.
- Создание и управление категориями.
- Автоматическое создание стандартных категорий.
- Поиск, фильтрация и сортировка задач.
- Просмотр статистики выполнения задач.
- Отслеживание просроченных и предстоящих задач.
- Адаптивный интерфейс для мобильных устройств.

### Администратор

- Просмотр списка зарегистрированных пользователей.
- Просмотр общей статистики приложения.
- Разграничение прав доступа по ролям.

## Технологический стек

| Компонент | Технология |
|---|---|
| Язык программирования | Python |
| Backend | FastAPI |
| Frontend | HTML5, CSS3, JavaScript |
| Шаблонизатор | Jinja2 |
| База данных | SQLite |
| ORM | SQLAlchemy |
| Валидация данных | Pydantic |
| Авторизация | OAuth2, JWT |
| Хеширование паролей | Passlib, bcrypt |
| ASGI-сервер | Uvicorn |
| Конфигурация | python-dotenv |
| Документация API | Swagger UI, ReDoc |
| Контроль версий | Git |

## Архитектура проекта

```text
TaskFlow/
├── app/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── static/
│   │   ├── css/
│   │   ├── images/
│   │   └── js/
│   ├── templates/
│   ├── database.py
│   ├── dependencies.py
│   ├── main.py
│   └── security.py
├── scripts/
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Установка и запуск

Для запуска рекомендуется Python 3.13.
Инструкция приведена для Windows PowerShell.

### 1. Открытие проекта

Скачайте репозиторий и откройте папку TaskFlow
в терминале.

### 2. Создание виртуального окружения

```powershell
python -m venv venv
```

### 3. Активация виртуального окружения

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Установка зависимостей

```powershell
pip install -r requirements.txt
```

### 5. Настройка переменных окружения

Создайте файл `.env` со случайным секретным ключом:

```powershell
python -c "import secrets; from pathlib import Path; Path('.env').write_text('TASKFLOW_SECRET_KEY=' + secrets.token_hex(32) + '\n', encoding='utf-8')"
```

Файл `.env.example` содержит пример конфигурации.

Не публикуйте содержимое файла `.env`.

### 6. Запуск приложения

```powershell
uvicorn app.main:app --reload
```

База данных SQLite создаётся автоматически
при первом запуске приложения.

## Адреса приложения

| Страница | Адрес |
|---|---|
| Главная страница | http://127.0.0.1:8000 |
| Регистрация | http://127.0.0.1:8000/register |
| Авторизация | http://127.0.0.1:8000/login |
| Личный кабинет | http://127.0.0.1:8000/cabinet |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |

## Безопасность

- Хеширование паролей с использованием bcrypt.
- Авторизация на основе JWT-токенов.
- Ограниченный срок действия токенов.
- Использование HttpOnly-cookie.
- Защита изменяющих запросов от CSRF.
- Разграничение прав пользователей и администратора.
- Изоляция личных задач и категорий пользователей.
- Хранение секретного ключа в переменных окружения.
- Исключение конфиденциальных файлов из репозитория.

Приложение настроено для локального запуска.
Для публичного развёртывания необходима дополнительная
настройка HTTPS и параметров безопасности.


<p align="center">
  <b>TaskFlow — PLAN. FOCUS. ACHIEVE.</b>
</p>
