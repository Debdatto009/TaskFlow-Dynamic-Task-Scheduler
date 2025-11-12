document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskDateInput = document.getElementById('task-date');
    const taskStartTimeInput = document.getElementById('task-start-time');
    const taskEndTimeInput = document.getElementById('task-end-time');
    const taskListContainer = document.getElementById('task-list-container');

    if (!taskForm || !taskInput || !taskDateInput || !taskStartTimeInput || !taskEndTimeInput || !taskListContainer) return;

    const today = new Date().toISOString().split('T')[0];
    taskDateInput.value = today;

    try { loadTasks(); } catch (error) { console.error("Error loading tasks:", error); }
    taskForm.addEventListener('submit', handleAddTask);

    function handleAddTask(e) {
        e.preventDefault();
        const taskText = taskInput.value.trim();
        const taskDate = taskDateInput.value;
        const taskStartTime = taskStartTimeInput.value;
        const taskEndTime = taskEndTimeInput.value;

        if (taskText === '' || taskDate === '' || taskStartTime === '' || taskEndTime === '' || taskEndTime <= taskStartTime) {
            showInputError(taskInput);
            return;
        }

        const task = {
            id: 'task_' + Date.now(),
            text: taskText,
            date: taskDate,
            startTime: taskStartTime,
            endTime: taskEndTime,
            completed: false
        };

        createTaskElement(task);
        saveTask(task);

        taskInput.value = '';
        taskDateInput.value = today;
        taskStartTimeInput.value = '';
        taskEndTimeInput.value = '';
    }

    function createTaskElement(task) {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item adding';
        taskItem.id = task.id;
        if (task.completed) taskItem.classList.add('completed');

        const formattedDate = formatTaskDate(task.date);
        const formattedStartTime = formatTime(task.startTime);
        const formattedEndTime = formatTime(task.endTime);
        const timeText = `${formattedStartTime} - ${formattedEndTime}`;

        taskItem.innerHTML = `
            <div class="task-content">
                <p>${task.text}</p>
                <div class="task-details">
                    <span>${formattedDate}</span>
                    <span>•</span>
                    <span>${timeText}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-action-btn complete-btn" aria-label="Toggle complete">&#10003;</button>
                <button class="task-action-btn delete-btn" aria-label="Delete task">&#128465;</button>
            </div>
        `;

        taskListContainer.appendChild(taskItem);

        setTimeout(() => taskItem.classList.remove('adding'), 500);

        const completeBtn = taskItem.querySelector('.complete-btn');
        const deleteBtn = taskItem.querySelector('.delete-btn');

        completeBtn.addEventListener('click', () => toggleComplete(task.id));
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
    }

    function toggleComplete(taskId) {
        const taskElement = document.getElementById(taskId);
        taskElement.classList.toggle('completed');
        const tasks = getTasksFromStorage();
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            saveAllTasks(tasks);
        }
    }

    function deleteTask(taskId) {
        const taskElement = document.getElementById(taskId);
        taskElement.classList.add('deleting');
        let tasks = getTasksFromStorage();
        tasks = tasks.filter(t => t.id !== taskId);
        saveAllTasks(tasks);
        taskElement.addEventListener('animationend', () => taskElement.remove());
    }

    function getTasksFromStorage() {
        return JSON.parse(localStorage.getItem('tasks')) || [];
    }

    function saveTask(task) {
        const tasks = getTasksFromStorage();
        tasks.push(task);
        saveAllTasks(tasks);
    }

    function saveAllTasks(tasks) {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function loadTasks() {
        const tasks = getTasksFromStorage();
        tasks.forEach(task => createTaskElement(task));
    }

    function formatTaskDate(dateString) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const inputDate = new Date(dateString + 'T00:00:00');

        if (inputDate.getTime() === today.getTime()) return 'Today';
        else if (inputDate.getTime() === tomorrow.getTime()) return 'Tomorrow';
        else return inputDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    function formatTime(timeString) {
        const [hour, minute] = timeString.split(':');
        const hourInt = parseInt(hour, 10);
        const ampm = hourInt >= 12 ? 'PM' : 'AM';
        const formattedHour = hourInt % 12 || 12;
        return `${formattedHour}:${minute} ${ampm}`;
    }

    function showInputError(inputElement) {
        inputElement.classList.add('invalid');
        setTimeout(() => inputElement.classList.remove('invalid'), 500);
    }
});
