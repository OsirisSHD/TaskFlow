console.log("TaskFlow успешно загружен");

const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        const message = document.getElementById("form-message");
        const submitButton = registerForm.querySelector("button[type='submit']");

        message.textContent = "";
        message.className = "";

        // Проверяем совпадение паролей
        if (password !== confirmPassword) {
            message.textContent = "Пароли не совпадают";
            message.className = "message-error";
            return;
        }

        submitButton.disabled = true;

        try {
            // Отправляем запрос на сервер
            const response = await fetch("/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent = "Регистрация прошла успешно!";
                message.className = "message-success";

                registerForm.reset();

            } else {
                if (Array.isArray(data.detail)) {
                    message.textContent = data.detail
                        .map(error => error.msg)
                        .join("; ");
                } else {
                    message.textContent =
                        data.detail || "Ошибка регистрации";
                }

                message.className = "message-error";
            }

        } catch (error) {
            message.textContent = "Не удалось связаться с сервером";
            message.className = "message-error";

        } finally {
            submitButton.disabled = false;
        }
    });
}


const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("form-message");
        const submitButton = loginForm.querySelector("button[type='submit']");

        message.textContent = "";
        message.className = "";

        submitButton.disabled = true;

        const formData = new URLSearchParams();

        formData.append("username", username);
        formData.append("password", password);

        try {
            const response = await fetch("/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formData
            });

            const data = await response.json();

            if (response.ok && data.access_token) {
                window.location.href = "/cabinet";

            } else {
                message.textContent = "Неверное имя пользователя или пароль";
                message.className = "message-error";
            }

        } catch (error) {
            message.textContent = "Не удалось связаться с сервером";
            message.className = "message-error";

        } finally {
            submitButton.disabled = false;
        }
    });
}


// Выход из аккаунта

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", async function () {

        const message = document.getElementById("logout-message");

        logoutButton.disabled = true;

        try {
            const response = await fetch("/auth/logout", {
                method: "POST"
            });

            if (response.ok) {
                window.location.replace("/login");
            } else {
                message.textContent = "Не удалось выйти из аккаунта";
            }

        } catch (error) {
            message.textContent = "Ошибка соединения с сервером";

        } finally {
            logoutButton.disabled = false;
        }
    });
}


// Загрузка статистики личного кабинета

const dashboardStats = document.getElementById("dashboard-stats");

if (dashboardStats) {
    loadDashboard();
}

async function loadDashboard() {

    const message = document.getElementById("dashboard-message");

    try {
        const response = await fetch("/dashboard/");

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки статистики");
        }

        const data = await response.json();

        // Основные показатели
        document.getElementById("total-tasks").textContent =
            data.total_tasks;

        document.getElementById("active-tasks").textContent =
            data.active_tasks;

        document.getElementById("completed-tasks").textContent =
            data.completed_tasks;

        document.getElementById("overdue-tasks").textContent =
            data.overdue_tasks;

        // Статусы задач
        document.getElementById("pending-tasks").textContent =
            data.pending_tasks;

        document.getElementById("in-progress-tasks").textContent =
            data.in_progress_tasks;

        document.getElementById("completed-count").textContent =
            data.completed_tasks;

        // Прогресс выполнения
        document.getElementById("completion-rate").textContent =
            data.completion_rate + "%";

        document.getElementById("completion-bar").style.width =
            data.completion_rate + "%";

        document.getElementById("completion-text").textContent =
            `Выполнено ${data.completed_tasks} из ${data.total_tasks} задач`;

        // Ближайшие задачи
        const upcomingContainer =
            document.getElementById("upcoming-tasks");

        upcomingContainer.replaceChildren();

        if (data.upcoming_tasks.length === 0) {

            const empty = document.createElement("p");
            empty.className = "muted-text";
            empty.textContent = "Нет предстоящих задач";

            upcomingContainer.appendChild(empty);

        } else {

            data.upcoming_tasks.forEach(task => {

                const item = document.createElement("div");
                item.className = "upcoming-item";

                const title = document.createElement("h3");
                title.textContent = task.title;

                const date = document.createElement("p");

                date.textContent = task.due_date
                    ? "Срок: " + new Date(task.due_date)
                        .toLocaleString("ru-RU")
                    : "Без срока выполнения";

                item.appendChild(title);
                item.appendChild(date);

                upcomingContainer.appendChild(item);

            });
        }

    } catch (error) {
        message.textContent = "Не удалось загрузить статистику задач";
        console.error(error);
    }
}


// Загрузка списка задач

const tasksList = document.getElementById("tasks-list");

async function loadTasks() {

    const message = document.getElementById("tasks-message");

    const statusLabels = {
        pending: "Ожидает выполнения",
        in_progress: "В процессе",
        completed: "Выполнена"
    };

    const priorityLabels = {
        low: "Низкий приоритет",
        medium: "Средний приоритет",
        high: "Высокий приоритет"
    };

    try {

        const response = await fetch(buildTasksUrl());

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки задач");
        }

        const tasks = await response.json();

        const categoryNames = new Map();

        try {
            const categoriesResponse = await fetch("/categories/");

            if (categoriesResponse.status === 401) {
                window.location.replace("/login");
                return;
            }

            if (!categoriesResponse.ok) {
                throw new Error("Ошибка загрузки категорий");
            }

            const categories = await categoriesResponse.json();

            categories.forEach(category => {
                categoryNames.set(category.id, category.name);
            });

        } catch (error) {
            console.error(error);
        }

        tasksList.replaceChildren();
        message.textContent = "";

        if (tasks.length === 0) {

            const empty = document.createElement("p");
            empty.className = "muted-text";
            empty.textContent = "Задачи не найдены.";

            tasksList.appendChild(empty);
            return;
        }

        tasks.forEach(task => {

            const card = document.createElement("article");
            card.className = "task-card";

            if (task.status === "completed") {
                card.classList.add("completed");
            }

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.className = "task-description";
            description.textContent =
                task.description || "Без описания";

            const meta = document.createElement("div");
            meta.className = "task-meta";

            const status = document.createElement("span");
            status.className =
                "task-tag status-" + task.status;
            status.textContent =
                statusLabels[task.status] || task.status;

            const priority = document.createElement("span");
            priority.className =
                "task-tag priority-" + task.priority;
            priority.textContent =
                priorityLabels[task.priority] || task.priority;

            const date = document.createElement("p");
            date.className = "task-date";

            date.textContent = task.due_date
                ? "Срок: " + new Date(task.due_date)
                    .toLocaleString("ru-RU")
                : "Без срока выполнения";

            // Отображение категории задачи

            const category = document.createElement("span");

            category.className = "task-tag task-category";

            if (task.category_id == null) {

                category.classList.add("no-category");
                category.textContent = "Без категории";

            } else {

                category.textContent =
                    categoryNames.get(task.category_id)
                    || "Категория недоступна";

            }

            meta.append(status, priority, category);

            card.append(title, description, meta, date);

            
const actions = document.createElement("div");
actions.className = "task-actions";

// Кнопка завершения

if (task.status !== "completed") {

    const completeButton = document.createElement("button");

    completeButton.type = "button";
    completeButton.className = "btn-complete";
    completeButton.textContent = "✓ Завершить";

    completeButton.addEventListener("click", function () {
        completeTask(task.id, completeButton);
    });

    actions.appendChild(completeButton);
}

// Кнопка редактирования

const editButton = document.createElement("button");

editButton.type = "button";
editButton.className = "btn-edit";
editButton.textContent = "Редактировать";

editButton.addEventListener("click", function () {
    openEditTask(task);
});

actions.appendChild(editButton);

// Кнопка удаления

const deleteButton = document.createElement("button");

deleteButton.type = "button";
deleteButton.className = "btn-delete";
deleteButton.textContent = "Удалить";

deleteButton.addEventListener("click", function () {
    deleteTask(task, deleteButton);
});

actions.appendChild(deleteButton);

card.appendChild(actions);


            tasksList.appendChild(card);

        });

    } catch (error) {

        tasksList.replaceChildren();
        message.textContent = "Не удалось загрузить задачи";
        console.error(error);

    }
}


// Создание новой задачи

let editingTaskId = null;
let taskFormBusy = false;

const newTaskButton =
    document.getElementById("new-task-button");

const taskFormPanel =
    document.getElementById("task-form-panel");

const taskCreateForm =
    document.getElementById("task-create-form");

const cancelTaskButton =
    document.getElementById("cancel-task-button");



    if (newTaskButton && taskCreateForm) {

        newTaskButton.addEventListener("click", async function () {
    
            if (taskFormBusy) return;
    
            editingTaskId = null;
    
            taskCreateForm.reset();
    
            document.getElementById("task-form-heading")
                .textContent = "Создание задачи";
    
            document.getElementById("task-form-message")
                .textContent = "";
    
            const submitButton =
                taskCreateForm.querySelector('button[type="submit"]');
    
            submitButton.textContent = "Создать задачу";
    
            taskFormPanel.hidden = false;
    
            taskFormBusy = true;
            submitButton.disabled = true;
    
            try {
                await loadTaskCategories();
            } finally {
                taskFormBusy = false;
                submitButton.disabled = false;
            }
    
            document.getElementById("task-title").focus();
    
        });
    
        cancelTaskButton.addEventListener("click", function () {
    
            if (taskFormBusy) return;
    
            editingTaskId = null;
    
            taskFormPanel.hidden = true;
    
            taskCreateForm.reset();
    
        });
    }
    

// Загрузка категорий для формы задачи

async function loadTaskCategories() {

    const select = document.getElementById("task-category");

    const message = document.getElementById("task-form-message");

    select.replaceChildren(
        new Option("Без категории", "")
    );

    try {

        const response = await fetch("/categories/");

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки категорий");
        }

        const categories = await response.json();

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            select.appendChild(option);

        });

    } catch (error) {

        message.textContent = "Не удалось загрузить категории";
        console.error(error);

    }
}


// Создание и редактирование задач

if (taskCreateForm) {

    taskCreateForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (taskFormBusy) return;

        const message =
            document.getElementById("task-form-message");

        const submitButton =
            taskCreateForm.querySelector('button[type="submit"]');

        const title =
            document.getElementById("task-title").value.trim();

        const description =
            document.getElementById("task-description").value.trim();

        const status =
            document.getElementById("task-status").value;

        const priority =
            document.getElementById("task-priority").value;

        const dueDate =
            document.getElementById("task-due-date").value;

        const categoryId =
            document.getElementById("task-category").value;

        message.textContent = "";

        if (!title) {
            message.textContent = "Введите название задачи";
            return;
        }

        const taskData = {
            title: title,
            description: description || null,
            status: status,
            priority: priority,
            due_date: dueDate || null,
            category_id: categoryId ? Number(categoryId) : null
        };

        const isEditing = editingTaskId !== null;

        const url = isEditing
            ? `/tasks/${editingTaskId}`
            : "/tasks/";

        const method = isEditing ? "PUT" : "POST";

        taskFormBusy = true;

        submitButton.disabled = true;
        newTaskButton.disabled = true;
        cancelTaskButton.disabled = true;

        submitButton.textContent = "Сохранение...";

        try {

            const response = await fetch(url, {

                method: method,

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(taskData)

            });

            if (response.status === 401) {
                window.location.replace("/login");
                return;
            }

            const data = await response.json();

            if (response.ok) {

                editingTaskId = null;

                taskCreateForm.reset();

                taskFormPanel.hidden = true;

                await loadTasks();

            } else {

                if (Array.isArray(data.detail)) {

                    message.textContent = data.detail
                        .map(error => error.msg)
                        .join("; ");

                } else {

                    message.textContent =
                        data.detail || "Не удалось сохранить задачу";

                }

            }

        } catch (error) {

            message.textContent = "Ошибка соединения с сервером";
            console.error(error);

        } finally {

            taskFormBusy = false;

            submitButton.disabled = false;
            newTaskButton.disabled = false;
            cancelTaskButton.disabled = false;

            submitButton.textContent = editingTaskId !== null
                ? "Сохранить изменения"
                : "Создать задачу";

        }

    });

}

// Открытие формы редактирования задачи

async function openEditTask(task) {

    if (taskFormBusy) return;

    editingTaskId = task.id;

    taskCreateForm.reset();

    document.getElementById("task-form-heading")
        .textContent = "Редактирование задачи";

    document.getElementById("task-form-message")
        .textContent = "";

    document.getElementById("task-title").value =
        task.title;

    document.getElementById("task-description").value =
        task.description || "";

    document.getElementById("task-status").value =
        task.status;

    document.getElementById("task-priority").value =
        task.priority;

    document.getElementById("task-due-date").value =
        task.due_date ? task.due_date.slice(0, 16) : "";

    const submitButton =
        taskCreateForm.querySelector('button[type="submit"]');

    submitButton.textContent = "Сохранить изменения";

    taskFormPanel.hidden = false;

    taskFormBusy = true;
    submitButton.disabled = true;

    try {

        await loadTaskCategories();

        document.getElementById("task-category").value =
            task.category_id ? String(task.category_id) : "";

    } finally {

        taskFormBusy = false;
        submitButton.disabled = false;

    }

    taskFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    document.getElementById("task-title").focus();
}


// Быстрое завершение задачи

async function completeTask(taskId, button) {

    const message = document.getElementById("tasks-message");

    if (taskFormBusy || !taskFormPanel.hidden) {
        message.textContent = "Сначала закрой форму задачи";
        return;
    }

    message.textContent = "";

    taskFormBusy = true;

    button.disabled = true;
    button.textContent = "Завершение...";

    try {

        const response = await fetch(
            `/tasks/${taskId}/complete`,
            {
                method: "PATCH"
            }
        );

        if (response.status === 401) {

            window.location.replace("/login");
            return;

        }

        if (response.ok) {

            await loadTasks();

        } else {

            const data = await response.json();

            message.textContent =
                data.detail || "Не удалось завершить задачу";

        }

    } catch (error) {

        message.textContent = "Ошибка соединения с сервером";

        console.error(error);

    } finally {

        taskFormBusy = false;

        button.disabled = false;
        button.textContent = "✓ Завершить";

    }
}


// Удаление задачи

async function deleteTask(task, button) {

    const message = document.getElementById("tasks-message");

    if (taskFormBusy || !taskFormPanel.hidden) {
        message.textContent = "Сначала закрой форму задачи";
        return;
    }

    message.textContent = "";

    taskFormBusy = true;

    let confirmed;
    
    try {
        confirmed = await confirmTaskDeletion(task.title);
    } catch (error) {
        taskFormBusy = false;
        message.textContent = "Не удалось открыть окно подтверждения";
        console.error(error);
        return;
    }
    
    if (!confirmed) {
        taskFormBusy = false;
        return;
    }

    button.disabled = true;
    button.textContent = "Удаление...";

    try {

        const response = await fetch(
            `/tasks/${task.id}`,
            {
                method: "DELETE"
            }
        );

        if (response.status === 401) {

            window.location.replace("/login");
            return;

        }

        if (response.ok) {

            await loadTasks();

        } else {

            const data = await response.json();

            message.textContent =
                data.detail || "Не удалось удалить задачу";

        }

    } catch (error) {

        message.textContent = "Ошибка соединения с сервером";

        console.error(error);

    } finally {

        taskFormBusy = false;

        button.disabled = false;
        button.textContent = "Удалить";

    }
}


// Модальное окно подтверждения удаления

function confirmTaskDeletion(taskTitle) {

    return new Promise(resolve => {

        const modal =
            document.getElementById("delete-task-modal");

        const taskName =
            document.getElementById("delete-task-name");

        const confirmButton =
            document.getElementById("confirm-delete-button");

        const cancelButton =
            document.getElementById("cancel-delete-button");

        const closeButton =
            document.getElementById("close-delete-modal");

        taskName.textContent = taskTitle;

        modal.returnValue = "cancel";

        confirmButton.onclick = function () {
            modal.close("confirm");
        };

        cancelButton.onclick = function () {
            modal.close("cancel");
        };

        closeButton.onclick = function () {
            modal.close("cancel");
        };

        modal.onclick = function (event) {

            if (event.target === modal) {

                const rect = modal.getBoundingClientRect();

                const outside =
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;

                if (outside) {
                    modal.close("cancel");
                }
            }
        };

        modal.addEventListener("close", function () {

            resolve(modal.returnValue === "confirm");

        }, { once: true });

        modal.showModal();

    });
}

// Формирование URL с параметрами фильтрации

function buildTasksUrl() {
    const params = new URLSearchParams();

    const search = document.getElementById("task-search").value.trim();
    const status = document.getElementById("filter-status").value;
    const priority = document.getElementById("filter-priority").value;
    const category = document.getElementById("filter-category").value;
    const sort = document.getElementById("filter-sort").value;

    if (search) {
        params.set("search", search);
    }

    if (status) {
        params.set("status", status);
    }

    if (priority) {
        params.set("priority", priority);
    }

    if (category) {
        params.set("category_id", category);
    }

    if (sort) {
        params.set("sort_by", sort);
    }

    const queryString = params.toString();

    return queryString
        ? `/tasks/?${queryString}`
        : "/tasks/";
}

// Управление фильтрами задач

const taskFiltersForm = document.getElementById("task-filters-form");
const resetFiltersButton = document.getElementById("reset-filters-button");

if (taskFiltersForm && resetFiltersButton) {

    taskFiltersForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        await loadTasks();
    });

    resetFiltersButton.addEventListener("click", async function () {

        taskFiltersForm.reset();
    
        window.history.replaceState(
            null,
            "",
            "/cabinet/tasks"
        );
    
        await loadTasks();
    
    });

}

// Загрузка категорий для панели фильтрации

async function loadFilterCategories() {
    const select = document.getElementById("filter-category");

    if (!select) {
        return;
    }

    select.replaceChildren(new Option("Все категории", ""));

    try {
        const response = await fetch("/categories/");

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки категорий");
        }

        const categories = await response.json();

        categories.forEach(function (category) {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            select.appendChild(option);
        });

        // Получение категории из адресной строки

        const urlParams = new URLSearchParams(
            window.location.search
        );

        const selectedCategoryId =
            urlParams.get("category_id");

        if (selectedCategoryId) {

            const categoryExists = categories.some(
                category =>
                    String(category.id) === selectedCategoryId
            );

            if (categoryExists) {
                select.value = selectedCategoryId;
            }

        }

    } catch (error) {
        console.error(error);

        select.replaceChildren(
            new Option("Не удалось загрузить категории", "")
        );
        select.disabled = true;
    }
}

        if (taskFiltersForm) {

            initializeTasksPage();

        }

        async function initializeTasksPage() {

            await loadFilterCategories();

            await loadTasks();

        }

// Оформление категорий

function getCategoryAppearance(name) {

    const appearances = {
        "университет": {
            color: "#635bdf",
            background: "#eeecff",
            icon: '<path d="m2 10 10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>'
        },

        "работа": {
            color: "#2563eb",
            background: "#dbeafe",
            icon: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 13v2h4v-2"/>'
        },

        "личное": {
            color: "#db2777",
            background: "#fce7f3",
            icon: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'
        },

        "спорт": {
            color: "#16a34a",
            background: "#dcfce7",
            icon: '<rect x="3" y="6" width="4" height="12" rx="1"/><rect x="17" y="6" width="4" height="12" rx="1"/><path d="M7 12h10M1 10v4M23 10v4"/>'
        },

        "саморазвитие": {
            color: "#ea580c",
            background: "#ffedd5",
            icon: '<path d="M12 5v16M12 5C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 1z"/>'
        },

        "дом": {
            color: "#0891b2",
            background: "#cffafe",
            icon: '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8"/>'
        }
    };

    const defaultAppearance = {
        color: "#635bdf",
        background: "#eeecff",
        icon: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10H3z"/>'
    };

    const key = name.trim().toLowerCase();

    return Object.hasOwn(appearances, key)
        ? appearances[key]
        : defaultAppearance;
}

// Загрузка карточек категорий

async function loadCategories() {

    const list = document.getElementById("categories-list");
    const message = document.getElementById("categories-message");

    if (!list || !message) {
        return;
    }

    try {

        const response = await fetch("/categories/");

        if (response.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки категорий");
        }

        const categories = await response.json();

        // Получение задач для статистики категорий

        const tasksResponse = await fetch("/tasks/");

        if (tasksResponse.status === 401) {
            window.location.replace("/login");
            return;
        }

        if (!tasksResponse.ok) {
            throw new Error("Ошибка загрузки статистики");
        }

        const tasks = await tasksResponse.json();

        list.replaceChildren();
        message.textContent = "";

        if (categories.length === 0) {

            const empty = document.createElement("p");

            empty.className = "muted-text";
            empty.textContent =
                "У тебя пока нет категорий. Создай первую!";

            list.appendChild(empty);
            return;
        }

        categories.forEach(category => {

            // Расчёт статистики категории

            const categoryTasks = tasks.filter(
                task => task.category_id === category.id
            );

            const totalTasks = categoryTasks.length;

            const completedTasks = categoryTasks.filter(
                task => task.status === "completed"
            ).length;

            const progress = totalTasks > 0
                ? Math.round(completedTasks / totalTasks * 100)
                : 0;

            const appearance =
                getCategoryAppearance(category.name);

            const card = document.createElement("article");
            card.className = "category-card";

            // Иконка категории

            const icon = document.createElement("div");

            icon.className = "category-icon";
            icon.style.backgroundColor = appearance.background;
            icon.style.color = appearance.color;
            icon.setAttribute("aria-hidden", "true");

            icon.innerHTML = `
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    ${appearance.icon}
                </svg>
            `;

            // Название категории

            const title = document.createElement("h3");
            title.textContent = category.name;

            // Статистика категории

            const stats = document.createElement("div");
            stats.className = "category-stats";

            // Общее количество задач

            const totalBlock = document.createElement("div");
            totalBlock.className = "category-stat";

            const totalLabel = document.createElement("span");
            totalLabel.textContent = "Всего задач";

            const totalValue = document.createElement("strong");
            totalValue.textContent = totalTasks;

            totalBlock.append(totalLabel, totalValue);

            // Выполненные задачи

            const completedBlock = document.createElement("div");
            completedBlock.className = "category-stat";

            const completedLabel = document.createElement("span");
            completedLabel.textContent = "Выполнено";

            const completedValue = document.createElement("strong");
            completedValue.className = "category-completed-value";
            completedValue.textContent = completedTasks;

            completedBlock.append(completedLabel, completedValue);

            stats.append(totalBlock, completedBlock);

            // Прогресс выполнения

            const progressBlock = document.createElement("div");
            progressBlock.className = "category-progress";

            const progressHeader = document.createElement("div");
            progressHeader.className = "category-progress-header";

            const progressLabel = document.createElement("span");
            progressLabel.textContent = "Прогресс";

            const progressValue = document.createElement("strong");
            progressValue.textContent = progress + "%";
            progressValue.style.color = appearance.color;

            progressHeader.append(progressLabel, progressValue);

            // Полоска прогресса

            const progressTrack = document.createElement("div");
            progressTrack.className = "category-progress-track";

            progressTrack.setAttribute("role", "progressbar");
            progressTrack.setAttribute("aria-label", "Прогресс выполнения задач");
            progressTrack.setAttribute("aria-valuemin", "0");
            progressTrack.setAttribute("aria-valuemax", "100");
            progressTrack.setAttribute("aria-valuenow", progress);

            const progressFill = document.createElement("div");
            progressFill.className = "category-progress-fill";

            progressFill.style.width = progress + "%";
            progressFill.style.backgroundColor = appearance.color;

            progressTrack.appendChild(progressFill);

            progressBlock.append(progressHeader, progressTrack);

            // Переход к задачам категории

            const viewTasksLink = document.createElement("a");

            viewTasksLink.className = "category-view-tasks";

            viewTasksLink.href =
                `/cabinet/tasks?category_id=${category.id}`;

            viewTasksLink.textContent = "Посмотреть задачи";

            const arrow = document.createElement("span");
            arrow.textContent = "→";
            arrow.setAttribute("aria-hidden", "true");

            viewTasksLink.appendChild(arrow);


            // Кнопки управления

            const actions = document.createElement("div");
            actions.className = "category-actions";

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "btn-edit";
            editButton.textContent = "Редактировать";
            editButton.addEventListener("click", function () {
                openEditCategory(category);
            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "btn-delete";
            deleteButton.textContent = "Удалить";
            deleteButton.addEventListener("click", function () {
                deleteCategory(category, deleteButton);
            });

            actions.append(editButton, deleteButton);

            card.append(
                icon,
                title,
                stats,
                progressBlock,
                viewTasksLink,
                actions
            );

            list.appendChild(card);

        });

    } catch (error) {

        list.replaceChildren();

        message.textContent =
            "Не удалось загрузить категории";

        console.error(error);

    }
}

// Запуск загрузки на странице категорий

if (document.getElementById("categories-list")) {
    loadCategories();
}

// Управление формой категории

let editingCategoryId = null;
let categoryFormBusy = false;

const newCategoryButton =
    document.getElementById("new-category-button");

const categoryFormPanel =
    document.getElementById("category-form-panel");

const categoryCreateForm =
    document.getElementById("category-create-form");

const cancelCategoryButton =
    document.getElementById("cancel-category-button");


if (newCategoryButton && categoryCreateForm) {

    newCategoryButton.addEventListener("click", function () {

        if (categoryFormBusy) {
            return;
        }

        editingCategoryId = null;

        categoryCreateForm.reset();

        document.getElementById(
            "category-form-heading"
        ).textContent = "Создание категории";

        document.getElementById(
            "category-form-message"
        ).textContent = "";

        categoryCreateForm.querySelector(
            'button[type="submit"]'
        ).textContent = "Создать категорию";

        categoryFormPanel.hidden = false;

        document.getElementById("category-name").focus();

    });

    cancelCategoryButton.addEventListener("click", function () {

        if (categoryFormBusy) {
            return;
        }

        editingCategoryId = null;

        categoryFormPanel.hidden = true;

        categoryCreateForm.reset();

        newCategoryButton.focus();

    });

}

// Отправка формы создания и редактирования категории

if (categoryCreateForm) {

    categoryCreateForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            if (categoryFormBusy) {
                return;
            }

            const name = document.getElementById(
                "category-name"
            ).value.trim();

            const message = document.getElementById(
                "category-form-message"
            );

            const submitButton =
                categoryCreateForm.querySelector(
                    'button[type="submit"]'
                );

            message.textContent = "";

            if (name.length < 2 || name.length > 50) {

                message.textContent =
                    "Название должно содержать от 2 до 50 символов.";

                return;
            }

            // Определяем режим работы формы

            const isEditing = editingCategoryId !== null;

            const url = isEditing
                ? `/categories/${editingCategoryId}`
                : "/categories/";

            const method = isEditing ? "PUT" : "POST";

            categoryFormBusy = true;

            submitButton.disabled = true;
            newCategoryButton.disabled = true;
            cancelCategoryButton.disabled = true;

            submitButton.textContent = "Сохранение...";

            try {

                const response = await fetch(url, {

                    method: method,

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name
                    })

                });

                if (response.status === 401) {

                    window.location.replace("/login");
                    return;

                }

                const data = await response.json();

                if (response.ok) {

                    editingCategoryId = null;

                    categoryCreateForm.reset();

                    categoryFormPanel.hidden = true;

                    await loadCategories();

                } else if (response.status === 409) {

                    message.textContent =
                        "Категория с таким названием уже существует.";

                } else if (response.status === 422) {

                    message.textContent =
                        "Проверь правильность названия категории.";

                } else if (response.status === 404) {

                    message.textContent =
                        "Категория не найдена.";

                } else {

                    message.textContent =
                        typeof data.detail === "string"
                            ? data.detail
                            : "Не удалось сохранить категорию.";

                }

            } catch (error) {

                message.textContent =
                    "Ошибка соединения с сервером.";

                console.error(error);

            } finally {

                categoryFormBusy = false;

                submitButton.disabled = false;
                newCategoryButton.disabled = false;
                cancelCategoryButton.disabled = false;

                submitButton.textContent =
                    editingCategoryId !== null
                        ? "Сохранить изменения"
                        : "Создать категорию";

                if (categoryFormPanel.hidden) {
                    newCategoryButton.focus();
                }

            }

        }
    );

}

// Открытие формы редактирования категории

function openEditCategory(category) {

    if (categoryFormBusy) {
        return;
    }

    editingCategoryId = category.id;

    categoryCreateForm.reset();

    document.getElementById(
        "category-form-heading"
    ).textContent = "Редактирование категории";

    document.getElementById(
        "category-form-message"
    ).textContent = "";

    document.getElementById(
        "category-name"
    ).value = category.name;

    categoryCreateForm.querySelector(
        'button[type="submit"]'
    ).textContent = "Сохранить изменения";

    categoryFormPanel.hidden = false;

    categoryFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    document.getElementById("category-name").focus();

}

// Подтверждение удаления категории

function confirmCategoryDeletion(categoryName) {

    return new Promise((resolve) => {

        const modal = document.getElementById(
            "delete-category-modal"
        );

        const name = document.getElementById(
            "delete-category-name"
        );

        const confirmButton = document.getElementById(
            "confirm-delete-category-button"
        );

        const cancelButton = document.getElementById(
            "cancel-delete-category-button"
        );

        const closeButton = document.getElementById(
            "close-delete-category-modal"
        );

        name.textContent = categoryName;

        modal.returnValue = "cancel";

        confirmButton.onclick = function () {
            modal.close("confirm");
        };

        cancelButton.onclick = function () {
            modal.close("cancel");
        };

        closeButton.onclick = function () {
            modal.close("cancel");
        };

        // Закрытие при нажатии вне окна

        modal.onclick = function (event) {

            if (event.target !== modal) {
                return;
            }

            const rect = modal.getBoundingClientRect();

            const outside =
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;

            if (outside) {
                modal.close("cancel");
            }

        };

        modal.addEventListener("close", function () {

            resolve(modal.returnValue === "confirm");

        }, { once: true });

        modal.showModal();

    });

}

// Удаление категории

async function deleteCategory(category, button) {

    if (categoryFormBusy || !categoryFormPanel.hidden) {
        return;
    }

    const message = document.getElementById(
        "categories-message"
    );

    message.textContent = "";

    categoryFormBusy = true;

    try {

        const confirmed = await confirmCategoryDeletion(
            category.name
        );

        if (!confirmed) {
            return;
        }

        button.disabled = true;
        newCategoryButton.disabled = true;

        button.textContent = "Удаление...";

        const response = await fetch(
            `/categories/${category.id}`,
            {
                method: "DELETE"
            }
        );

        if (response.status === 401) {

            window.location.replace("/login");
            return;

        }

        if (response.ok) {

            await loadCategories();

        } else {

            const data = await response.json();

            message.textContent =
                typeof data.detail === "string"
                    ? data.detail
                    : "Не удалось удалить категорию.";

        }

    } catch (error) {

        message.textContent =
            "Не удалось удалить категорию.";

        console.error(error);

    } finally {

        categoryFormBusy = false;

        button.disabled = false;
        newCategoryButton.disabled = false;

        button.textContent = "Удалить";

        if (!button.isConnected) {
            newCategoryButton.focus();
        }

    }

}

// ========================================
// Панель администратора
// ========================================

const adminUsersList =
    document.getElementById("admin-users-list");

if (adminUsersList) {
    loadAdminUsers();
}


async function loadAdminUsers() {

    const message =
        document.getElementById("admin-users-message");

    try {

        const response = await fetch("/admin/users");

        if (response.status === 401) {

            window.location.replace("/login");
            return;

        }

        if (response.status === 403) {

            adminUsersList.replaceChildren();

            message.textContent =
                "Недостаточно прав доступа";

            return;

        }

        if (!response.ok) {
            throw new Error("Ошибка загрузки пользователей");
        }

        const users = await response.json();

        adminUsersList.replaceChildren();
        message.textContent = "";

        if (users.length === 0) {

            const empty = document.createElement("p");

            empty.className = "muted-text";
            empty.textContent = "Пользователи не найдены.";

            adminUsersList.appendChild(empty);

            return;

        }

        renderAdminUsers(users);

    } catch (error) {

        adminUsersList.replaceChildren();

        message.textContent =
            "Не удалось загрузить пользователей";

        console.error(error);

    }

}

function renderAdminUsers(users) {

    adminUsersList.replaceChildren();

    const tableWrapper = document.createElement("div");
    tableWrapper.className = "admin-table-wrapper";

    const table = document.createElement("table");
    table.className = "admin-users-table";

    // Заголовки таблицы

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const headers = [
        "ID",
        "Пользователь",
        "Email",
        "Роль",
        "Дата регистрации"
    ];

    headers.forEach(function (header) {

        const th = document.createElement("th");

        th.textContent = header;
        th.scope = "col";

        headerRow.appendChild(th);

    });

    thead.appendChild(headerRow);

    // Строки пользователей

    const tbody = document.createElement("tbody");

    users.forEach(function (user) {

        const row = document.createElement("tr");

        const isCurrentUser =
        String(user.id) === adminUsersList.dataset.currentUserId;

        if (isCurrentUser) {
            row.classList.add("admin-current-user");
        }

        // ID

        const idCell = document.createElement("td");
        idCell.className = "admin-user-id";
        idCell.textContent = "#" + user.id;

        // Имя пользователя

        const usernameCell = document.createElement("td");

        const userInfo = document.createElement("div");
        userInfo.className = "admin-user-info";

        const avatar = document.createElement("span");
        avatar.className = "admin-user-avatar";

        avatar.textContent =
            user.username.charAt(0).toUpperCase();

        const username = document.createElement("strong");
        if (isCurrentUser) {

            const selfLabel = document.createElement("span");
        
            selfLabel.className = "admin-user-self";
            selfLabel.textContent = "Это вы";
        
            username.appendChild(selfLabel);
        
        }
        username.textContent = user.username;

        userInfo.append(avatar, username);
        usernameCell.appendChild(userInfo);

        // Электронная почта

        const emailCell = document.createElement("td");

        emailCell.className = "admin-user-email";
        emailCell.textContent = user.email;

        // Роль пользователя

        const roleCell = document.createElement("td");

        const roleBadge = document.createElement("span");

        roleBadge.className = user.role === "admin"
            ? "admin-role-badge role-admin"
            : "admin-role-badge role-user";

        roleBadge.textContent = user.role === "admin"
            ? "Администратор"
            : "Пользователь";

        roleCell.appendChild(roleBadge);

        // Дата регистрации

        const dateCell = document.createElement("td");

        dateCell.className = "admin-user-date";

        dateCell.textContent =
            new Date(user.created_at).toLocaleDateString("ru-RU");

        // Добавление строки

        row.append(
            idCell,
            usernameCell,
            emailCell,
            roleCell,
            dateCell
        );

        tbody.appendChild(row);

    });

    table.append(thead, tbody);

    tableWrapper.appendChild(table);

    // Количество пользователей

    const total = document.createElement("p");

    total.className = "admin-users-total";

    total.textContent =
        "Всего пользователей: " + users.length;

    adminUsersList.append(tableWrapper, total);

}

// ========================================
// Общая статистика администратора
// ========================================

const adminStatsSection =
    document.querySelector(".admin-stats-section");

if (adminStatsSection) {
    loadAdminStats();
}


async function loadAdminStats() {

    const message =
        document.getElementById("admin-stats-message");

    try {

        const response = await fetch("/admin/stats");

        if (response.status === 401) {

            window.location.replace("/login");
            return;

        }

        if (response.status === 403) {

            message.textContent =
                "Недостаточно прав доступа";

            return;

        }

        if (!response.ok) {

            throw new Error("Ошибка загрузки статистики");

        }

        const stats = await response.json();

        document.getElementById(
            "admin-total-users"
        ).textContent = stats.total_users;

        document.getElementById(
            "admin-total-admins"
        ).textContent = stats.total_admins;

        document.getElementById(
            "admin-regular-users"
        ).textContent = stats.regular_users;

        document.getElementById(
            "admin-total-tasks"
        ).textContent = stats.total_tasks;

        document.getElementById(
            "admin-completed-tasks"
        ).textContent = stats.completed_tasks;

        document.getElementById(
            "admin-total-categories"
        ).textContent = stats.total_categories;

        message.textContent = "";

    } catch (error) {

        message.textContent =
            "Не удалось загрузить статистику системы";

        console.error(error);

    }

}

// ========================================
// Показать и скрыть пароль
// ========================================

const passwordEyeIcon = `
    <svg viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="1.8"
         stroke-linecap="round" stroke-linejoin="round"
         aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7
                 -3.5 7-10 7-10-7-10-7Z"/>
        <circle cx="12" cy="12" r="3"/>
    </svg>
`;

const passwordEyeOffIcon = `
    <svg viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="1.8"
         stroke-linecap="round" stroke-linejoin="round"
         aria-hidden="true">
        <path d="m3 3 18 18"/>
        <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7"/>
        <path d="M9.9 5.2A11 11 0 0 1 12 5
                 c6.5 0 10 7 10 7
                 a15 15 0 0 1-3 3.7"/>
        <path d="M6.3 6.3C3.5 8.5 2 12 2 12
                 s3.5 7 10 7
                 a10 10 0 0 0 5.7-1.7"/>
    </svg>
`;

document.querySelectorAll(".password-toggle").forEach(button => {

    const passwordInput = document.getElementById(
        button.dataset.target
    );

    if (!passwordInput) return;

    button.innerHTML = passwordEyeIcon;

    button.addEventListener("click", function () {

        const isHidden = passwordInput.type === "password";

        passwordInput.type = isHidden
            ? "text"
            : "password";

        button.innerHTML = isHidden
            ? passwordEyeOffIcon
            : passwordEyeIcon;

        button.setAttribute(
            "aria-label",
            isHidden ? "Скрыть пароль" : "Показать пароль"
        );

        button.setAttribute(
            "aria-pressed",
            String(isHidden)
        );

    });

});

// ========================================
// Мобильное меню
// ========================================

const mobileMenuToggle = document.getElementById(
    "mobile-menu-toggle"
);

const sidebarMenu = document.getElementById(
    "sidebar-menu"
);

if (mobileMenuToggle && sidebarMenu) {

    function setMobileMenu(open) {

        sidebarMenu.classList.toggle("is-open", open);

        mobileMenuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        mobileMenuToggle.setAttribute(
            "aria-label",
            open ? "Закрыть меню" : "Открыть меню"
        );
    }

    mobileMenuToggle.addEventListener("click", function () {

        const isOpen = sidebarMenu.classList.contains(
            "is-open"
        );

        setMobileMenu(!isOpen);
    });

    sidebarMenu.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", function () {
            setMobileMenu(false);
        });

    });

    document.addEventListener("keydown", function (event) {

        if (
            event.key === "Escape" &&
            sidebarMenu.classList.contains("is-open")
        ) {
            setMobileMenu(false);
            mobileMenuToggle.focus();
        }

    });

    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {
            setMobileMenu(false);
        }

    });
}