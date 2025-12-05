document.addEventListener('DOMContentLoaded', () => {
    const addTaskForm = document.getElementById('add-task-form');
    const taskTitleInput = document.getElementById('task-title-input');
    const taskDueDateInput = document.getElementById('task-due-date-input');
    const taskCategoryInput = document.getElementById('task-category-input');
    const taskPriorityInput = document.getElementById('task-priority-input');
    const taskList = document.getElementById('task-list');
    const searchInput = document.getElementById('search-input');
    const filterStatus = document.getElementById('filter-status');
    const filterCategory = document.getElementById('filter-category');
    const filterDateStart = document.getElementById('filter-date-start');
    const filterDateEnd = document.getElementById('filter-date-end');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const reminderNotification = document.getElementById('reminder-notification');
    const reminderText = document.getElementById('reminder-text');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let dragSrcEl = null;

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        taskList.innerHTML = '';
        const filteredTasks = filterAndSearchTasks();

        filteredTasks.forEach((task, index) => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.setAttribute('draggable', true);
            taskItem.dataset.id = task.id;

            taskItem.innerHTML = `
                <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}" class="complete-checkbox">
                <div class="task-content">
                    <p class="task-title">${task.title}</p>
                    <div class="task-meta">
                        ${task.dueDate ? `<span>Due: ${task.dueDate}</span>` : ''}
                        <span class="category-badge ${task.category}">${task.category}</span>
                        <span class="priority-badge ${task.priority}">${task.priority}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" data-id="${task.id}">Edit</button>
                    <button class="delete-btn" data-id="${task.id}">Delete</button>
                </div>
            `;
            taskList.appendChild(taskItem);
        });
        addDragAndDropListeners();
    };

    const addTask = (e) => {
        e.preventDefault();
        const newTask = {
            id: Date.now(),
            title: taskTitleInput.value,
            dueDate: taskDueDateInput.value,
            category: taskCategoryInput.value,
            priority: taskPriorityInput.value,
            completed: false,
        };
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        addTaskForm.reset();
    };

    const handleTaskActions = (e) => {
        const id = Number(e.target.dataset.id);
        if (e.target.classList.contains('complete-checkbox')) {
            const task = tasks.find(t => t.id === id);
            task.completed = e.target.checked;
        } else if (e.target.classList.contains('delete-btn')) {
            tasks = tasks.filter(t => t.id !== id);
        } else if (e.target.classList.contains('edit-btn')) {
            editTask(id);
        }
        saveTasks();
        renderTasks();
    };

    const editTask = (id) => {
        const task = tasks.find(t => t.id === id);
        const newTitle = prompt('Edit task title:', task.title);
        if (newTitle) {
            task.title = newTitle;
            saveTasks();
            renderTasks();
        }
    };

    const filterAndSearchTasks = () => {
        let tempTasks = [...tasks];
        if (searchInput.value) {
            tempTasks = tempTasks.filter(t => t.title.toLowerCase().includes(searchInput.value.toLowerCase()));
        }
        if (filterStatus.value !== 'all') {
            tempTasks = tempTasks.filter(t => t.completed === (filterStatus.value === 'completed'));
        }
        if (filterCategory.value !== 'all') {
            tempTasks = tempTasks.filter(t => t.category === filterCategory.value);
        }
        if (filterDateStart.value) {
            tempTasks = tempTasks.filter(t => new Date(t.dueDate) >= new Date(filterDateStart.value));
        }
        if (filterDateEnd.value) {
            tempTasks = tempTasks.filter(t => new Date(t.dueDate) <= new Date(filterDateEnd.value));
        }
        return tempTasks;
    };
    
    const addDragAndDropListeners = () => {
        document.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragover', handleDragOver);
            item.addEventListener('drop', handleDrop);
            item.addEventListener('dragend', handleDragEnd);
        });
    };

    function handleDragStart(e) {
        dragSrcEl = this;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
        this.classList.add('dragging');
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDrop(e) {
        e.stopPropagation();
        if (dragSrcEl !== this) {
            const srcId = Number(dragSrcEl.dataset.id);
            const targetId = Number(this.dataset.id);
            const srcIndex = tasks.findIndex(t => t.id === srcId);
            const targetIndex = tasks.findIndex(t => t.id === targetId);

            const [removed] = tasks.splice(srcIndex, 1);
            tasks.splice(targetIndex, 0, removed);

            saveTasks();
            renderTasks();
        }
        return false;
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
    }

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    const checkReminders = () => {
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        tasks.forEach(task => {
            if (task.dueDate === today && !task.completed) {
                reminderText.textContent = `Reminder: "${task.title}" is due today!`;
                reminderNotification.classList.add('show');
                setTimeout(() => {
                    reminderNotification.classList.remove('show');
                }, 5000);
            }
        });
    };
    
    const initTheme = () => {
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            document.documentElement.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
        }
    };
    
    addTaskForm.addEventListener('submit', addTask);
    taskList.addEventListener('click', handleTaskActions);
    searchInput.addEventListener('input', renderTasks);
    filterStatus.addEventListener('change', renderTasks);
    filterCategory.addEventListener('change', renderTasks);
    filterDateStart.addEventListener('change', renderTasks);
    filterDateEnd.addEventListener('change', renderTasks);
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterStatus.value = 'all';
        filterCategory.value = 'all';
        filterDateStart.value = '';
        filterDateEnd.value = '';
        renderTasks();
    });
    themeToggleBtn.addEventListener('click', toggleTheme);
    
    initTheme();
    renderTasks();
    setInterval(checkReminders, 60000); // Check for reminders every minute
});