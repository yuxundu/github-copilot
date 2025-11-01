const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const statusMessage = document.getElementById("task-status");
const formHelp = document.getElementById("task-help");
const currentYear = document.getElementById("current-year");
const themeToggle = document.getElementById("theme-toggle");

const STORAGE_KEY = "task-manager-tasks";
const THEME_STORAGE_KEY = "task-manager-theme";
const HELP_TEXT = "Describe your task, then press Enter or Add Task.";
let tasks = [];
let activeFilter = "all";
let themePreference = "light";

const themeMediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function loadThemePreference() {
    let stored = null;
    try {
        stored = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (error) {
        console.error("Unable to read theme preference", error);
    }
    if (stored === "dark" || stored === "light") {
        return stored;
    }
    if (themeMediaQuery && themeMediaQuery.matches) {
        return "dark";
    }
    return "light";
}

function hasStoredTheme() {
    try {
        return localStorage.getItem(THEME_STORAGE_KEY) !== null;
    } catch (error) {
        console.error("Unable to access stored theme", error);
        return false;
    }
}

function saveThemePreference(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
        console.error("Unable to save theme preference", error);
    }
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
}

function updateThemeToggle(theme) {
    if (!themeToggle) {
        return;
    }
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
}

function initializeTheme() {
    themePreference = loadThemePreference();
    applyTheme(themePreference);
    updateThemeToggle(themePreference);

    if (themeMediaQuery) {
        const handleSystemThemeChange = event => {
            if (hasStoredTheme()) {
                return;
            }
            themePreference = event.matches ? "dark" : "light";
            applyTheme(themePreference);
            updateThemeToggle(themePreference);
        };

        if (typeof themeMediaQuery.addEventListener === "function") {
            themeMediaQuery.addEventListener("change", handleSystemThemeChange);
        } else if (typeof themeMediaQuery.addListener === "function") {
            themeMediaQuery.addListener(handleSystemThemeChange);
        }
    }
}

// Manage state and persistence
function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        tasks = saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Unable to load saved tasks", error);
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(title) {
    const newTask = {
        id: generateId(),
        title,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
    saveTasks();
    announce(`Added task: ${title}`);
    renderTasks();
}

function toggleTask(id, completed) {
    tasks = tasks.map(task => task.id === id ? { ...task, completed } : task);
    saveTasks();
    const action = completed ? "completed" : "marked active";
    const changedTask = tasks.find(task => task.id === id);
    if (changedTask) {
        announce(`Task ${action}: ${changedTask.title}`);
    }
    renderTasks();
}

function deleteTask(id) {
    const deletedTask = tasks.find(task => task.id === id);
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    if (deletedTask) {
        announce(`Deleted task: ${deletedTask.title}`);
    }
    renderTasks();
}

function setFilter(filter) {
    activeFilter = filter;
    filterButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.filter === filter);
    });
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";
    const filteredTasks = tasks.filter(task => {
        if (activeFilter === "pending") {
            return !task.completed;
        }
        if (activeFilter === "completed") {
            return task.completed;
        }
        return true;
    });

    if (filteredTasks.length === 0) {
        const hasTasks = tasks.length > 0;
        emptyState.textContent = hasTasks ? "No tasks match the current filter." : "No tasks yet. Create your first task above.";
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    const fragment = document.createDocumentFragment();

    filteredTasks.forEach(task => {
        const item = document.createElement("li");
        item.className = `task-item${task.completed ? " completed" : ""}`;
        item.dataset.id = task.id;

        const label = document.createElement("label");
        label.setAttribute("for", `task-${task.id}`);

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = `task-${task.id}`;
        checkbox.checked = task.completed;
        checkbox.dataset.action = "toggle";

        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        label.append(checkbox, title);

        const meta = document.createElement("span");
        meta.className = "task-meta";
        meta.textContent = formatDate(task.createdAt);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.dataset.action = "delete";
        deleteButton.setAttribute("aria-label", `Delete task: ${task.title}`);
        deleteButton.textContent = "Delete";

        item.append(label, meta, deleteButton);
        fragment.appendChild(item);
    });

    taskList.appendChild(fragment);
}

function formatDate(value) {
    try {
        const date = new Date(value);
        return `Added ${date.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })}`;
    } catch (error) {
        return "";
    }
}

function announce(message) {
    statusMessage.textContent = message;
}

function resetFormState() {
    taskInput.value = "";
    taskInput.removeAttribute("aria-invalid");
    formHelp.textContent = HELP_TEXT;
}

function showError(message) {
    taskInput.setAttribute("aria-invalid", "true");
    formHelp.textContent = message;
    announce(message);
}

function init() {
    loadTasks();
    renderTasks();
    taskInput.focus();
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }
}

initializeTheme();
init();

taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const trimmedValue = taskInput.value.trim();
    if (!trimmedValue) {
        showError("Enter a task before adding it.");
        taskInput.focus();
        return;
    }
    taskInput.value = trimmedValue;
    resetFormState();
    addTask(trimmedValue);
    taskInput.focus();
});

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
        announce(`${button.textContent} tasks shown.`);
    });
});

taskList.addEventListener("change", event => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.dataset.action === "toggle") {
        const taskItem = target.closest(".task-item");
        if (taskItem) {
            toggleTask(taskItem.dataset.id, target.checked);
        }
    }
});

taskList.addEventListener("click", event => {
    const target = event.target;
    if (target instanceof HTMLButtonElement && target.dataset.action === "delete") {
        const taskItem = target.closest(".task-item");
        if (taskItem) {
            deleteTask(taskItem.dataset.id);
        }
    }
});

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        themePreference = themePreference === "dark" ? "light" : "dark";
        applyTheme(themePreference);
        updateThemeToggle(themePreference);
        saveThemePreference(themePreference);
        announce(`Switched to ${themePreference} mode.`);
    });
}

taskInput.addEventListener("input", () => {
    if (taskInput.value.trim()) {
        resetFormState();
    }
});
