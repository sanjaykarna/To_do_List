// Get DOM elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');
const remainingTasksSpan = document.getElementById('remainingTasks');

// Tasks array to store all tasks
let tasks = [];
let taskIdCounter = 1;

// Task class for better organization
class Task {
    constructor(text) {
        this.id = taskIdCounter++;
        this.text = text.trim();
        this.completed = false;
        this.createdAt = new Date();
    }

    toggle() {
        this.completed = !this.completed;
    }
}

// Add event listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Focus input on page load
window.addEventListener('load', () => {
    taskInput.focus();
});

// Add task function
function addTask() {
    const taskText = taskInput.value.trim();
    
    // Validate input
    if (taskText === '') {
        taskInput.focus();
        taskInput.style.borderColor = '#dc3545';
        setTimeout(() => {
            taskInput.style.borderColor = '#e9ecef';
        }, 1000);
        return;
    }

    // Check for duplicate tasks
    const isDuplicate = tasks.some(task => 
        task.text.toLowerCase() === taskText.toLowerCase()
    );

    if (isDuplicate) {
        alert('This task already exists!');
        taskInput.focus();
        return;
    }

    // Create new task
    const newTask = new Task(taskText);
    tasks.push(newTask);

    // Clear input
    taskInput.value = '';
    taskInput.focus();

    // Update UI
    renderTasks();
    updateStats();
}

// Render all tasks
function renderTasks() {
    // Clear current tasks
    taskList.innerHTML = '';

    // Show/hide empty state
    if (tasks.length === 0) {
        emptyState.style.display = 'block';
        return;
    } else {
        emptyState.style.display = 'none';
    }

    // Sort tasks: incomplete first, then completed
    const sortedTasks = [...tasks].sort((a, b) => {
        if (a.completed === b.completed) {
            return b.id - a.id; // Newer tasks first within same completion status
        }
        return a.completed - b.completed; // Incomplete tasks first
    });

    // Create task elements
    sortedTasks.forEach(task => {
        const taskItem = createTaskElement(task);
        taskList.appendChild(taskItem);
    });
}

// Create individual task element
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.taskId = task.id;

    li.innerHTML = `
        <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTask(${task.id})">
            ${task.completed ? '✓' : ''}
        </div>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
    `;

    return li;
}

// Toggle task completion
function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.toggle();
        renderTasks();
        updateStats();
    }
}

// Delete task
function deleteTask(taskId) {
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        // Add fade out animation
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        taskElement.style.animation = 'slideOut 0.3s ease';
        
        setTimeout(() => {
            tasks.splice(taskIndex, 1);
            renderTasks();
            updateStats();
        }, 300);
    }
}

// Update task statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const remaining = total - completed;

    totalTasksSpan.textContent = total;
    completedTasksSpan.textContent = completed;
    remainingTasksSpan.textContent = remaining;
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize the app
updateStats();