// Task Management System
class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentEditId = null;
        this.emailSettings = this.loadEmailSettings();
        this.initializeEventListeners();
        this.setDefaultDate();
        this.renderTasks();
        this.initializeEmailService();
        this.startEmailScheduler();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => this.handleAddTask(e));
        document.getElementById('editForm').addEventListener('submit', (e) => this.handleEditTask(e));
        
        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e));
        
        // Modal controls
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());
        
        // Close modal when clicking outside
        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.id === 'editModal') {
                this.closeModal();
            }
        });
        
        // Email settings
        document.getElementById('saveEmailBtn').addEventListener('click', () => this.saveEmailSettings());
        document.getElementById('testEmailBtn').addEventListener('click', () => this.sendTestEmail());
        document.getElementById('emailNotifications').addEventListener('change', () => this.updateEmailSettings());
        document.getElementById('dailyReminders').addEventListener('change', () => this.updateEmailSettings());
    }

    // Set default date to today
    setDefaultDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        document.getElementById('taskDate').value = dateString;
    }

    // Generate unique ID for tasks
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Handle adding new task
    handleAddTask(e) {
        e.preventDefault();
        
        const taskName = document.getElementById('taskName').value.trim();
        const taskDescription = document.getElementById('taskDescription').value.trim();
        const taskDate = document.getElementById('taskDate').value;
        const taskTime = document.getElementById('taskTime').value;

        if (!taskName || !taskDate || !taskTime) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        const task = {
            id: this.generateId(),
            name: taskName,
            description: taskDescription,
            date: taskDate,
            time: taskTime,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.resetForm();
        this.showNotification('Task added successfully!', 'success');
        
        // Debug log
        console.log('Task added:', task);
        console.log('Total tasks:', this.tasks.length);
    }

    // Handle editing task
    handleEditTask(e) {
        e.preventDefault();
        
        const taskName = document.getElementById('editTaskName').value.trim();
        const taskDescription = document.getElementById('editTaskDescription').value.trim();
        const taskDate = document.getElementById('editTaskDate').value;
        const taskTime = document.getElementById('editTaskTime').value;

        if (!taskName || !taskDate || !taskTime) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        const taskIndex = this.tasks.findIndex(task => task.id === this.currentEditId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                name: taskName,
                description: taskDescription,
                date: taskDate,
                time: taskTime
            };
            
            this.saveTasks();
            this.renderTasks();
            this.closeModal();
            this.showNotification('Task updated successfully!', 'success');
        }
    }

    // Handle search
    handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        this.renderTasks(searchTerm);
    }

    // Toggle task completion
    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            
            const message = task.completed ? 'Task completed!' : 'Task marked as incomplete';
            this.showNotification(message, 'success');
        }
    }

    // Edit task
    editTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            this.currentEditId = taskId;
            document.getElementById('editTaskName').value = task.name;
            document.getElementById('editTaskDescription').value = task.description;
            document.getElementById('editTaskDate').value = task.date;
            document.getElementById('editTaskTime').value = task.time;
            this.showModal();
        }
    }

    // Delete task
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
            this.renderTasks();
            this.showNotification('Task deleted successfully!', 'success');
        }
    }

    // Show modal
    showModal() {
        document.getElementById('editModal').classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    // Close modal
    closeModal() {
        document.getElementById('editModal').classList.remove('show');
        document.body.style.overflow = 'auto';
        this.currentEditId = null;
    }

    // Reset form
    resetForm() {
        document.getElementById('taskForm').reset();
        this.setDefaultDate();
    }

    // Render tasks
    renderTasks(searchTerm = '') {
        const filteredTasks = searchTerm 
            ? this.tasks.filter(task => 
                task.name.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm)
              )
            : this.tasks;

        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayString = `${year}-${month}-${day}`;
        
        // Get start and end of current week (Sunday to Saturday)
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        const todayTasks = filteredTasks.filter(task => task.date === todayString);
        const weekTasks = filteredTasks.filter(task => {
            const taskDate = new Date(task.date);
            taskDate.setHours(0, 0, 0, 0);
            return taskDate >= startOfWeek && taskDate <= endOfWeek && task.date !== todayString;
        });

        // Debug logs
        console.log('Today tasks:', todayTasks.length);
        console.log('Week tasks:', weekTasks.length);
        console.log('All tasks:', this.tasks.length);
        
        this.renderTaskList('todayTasks', todayTasks);
        this.renderTaskList('weekTasks', weekTasks);
    }

    // Render task list
    renderTaskList(containerId, tasks) {
        const container = document.getElementById(containerId);
        
        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <h3>No tasks found</h3>
                    <p>Add a new task to get started!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = tasks.map(task => this.createTaskCard(task)).join('');
    }

    // Create task card HTML
    createTaskCard(task) {
        const taskDate = new Date(task.date);
        const formattedDate = taskDate.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        });
        
        const formattedTime = new Date(`2000-01-01T${task.time}`).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });

        return `
            <div class="task-card ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <div class="task-name">${this.escapeHtml(task.name)}</div>
                    <div class="task-actions">
                        <button class="action-btn complete-btn" onclick="taskManager.toggleTaskCompletion('${task.id}')" title="Toggle completion">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="action-btn edit-btn" onclick="taskManager.editTask('${task.id}')" title="Edit task">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="taskManager.deleteTask('${task.id}')" title="Delete task">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                <div class="task-meta">
                    <div class="task-date">
                        <i class="fas fa-calendar"></i>
                        <span>${formattedDate}</span>
                    </div>
                    <div class="task-time">
                        <i class="fas fa-clock"></i>
                        <span>${formattedTime}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
            color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('planmate-tasks', JSON.stringify(this.tasks));
    }

    // Load tasks from localStorage
    loadTasks() {
        const saved = localStorage.getItem('planmate-tasks');
        return saved ? JSON.parse(saved) : [];
    }

    // Email Settings Management
    loadEmailSettings() {
        const saved = localStorage.getItem('planmate-email-settings');
        const defaultSettings = {
            email: '',
            notificationsEnabled: true,
            dailyReminders: true,
            lastReminderSent: null
        };
        return saved ? JSON.parse(saved) : defaultSettings;
    }

    saveEmailSettings() {
        const email = document.getElementById('userEmail').value.trim();
        if (!email) {
            this.showNotification('Please enter a valid email address', 'error');
            return;
        }

        this.emailSettings.email = email;
        this.saveEmailSettingsToStorage();
        this.showNotification('Email settings saved successfully!', 'success');
    }

    updateEmailSettings() {
        this.emailSettings.notificationsEnabled = document.getElementById('emailNotifications').checked;
        this.emailSettings.dailyReminders = document.getElementById('dailyReminders').checked;
        this.saveEmailSettingsToStorage();
    }

    saveEmailSettingsToStorage() {
        localStorage.setItem('planmate-email-settings', JSON.stringify(this.emailSettings));
    }

    // Initialize EmailJS
    initializeEmailService() {
        // Initialize EmailJS with a public key (you'll need to get this from EmailJS)
        emailjs.init("YOUR_PUBLIC_KEY"); // Replace with your actual EmailJS public key
        
        // Load saved email settings into UI
        document.getElementById('userEmail').value = this.emailSettings.email;
        document.getElementById('emailNotifications').checked = this.emailSettings.notificationsEnabled;
        document.getElementById('dailyReminders').checked = this.emailSettings.dailyReminders;
    }

    // Email Scheduler
    startEmailScheduler() {
        // Check for tasks every minute
        setInterval(() => {
            this.checkAndSendReminders();
        }, 60000); // 60 seconds

        // Check immediately on load
        this.checkAndSendReminders();
    }

    checkAndSendReminders() {
        if (!this.emailSettings.notificationsEnabled || !this.emailSettings.email) {
            return;
        }

        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        const today = this.getTodayString();

        // Check if we already sent reminders today
        if (this.emailSettings.lastReminderSent === today) {
            return;
        }

        // Get today's tasks
        const todayTasks = this.tasks.filter(task => 
            task.date === today && !task.completed
        );

        if (todayTasks.length > 0) {
            this.sendTaskReminder(todayTasks);
            this.emailSettings.lastReminderSent = today;
            this.saveEmailSettingsToStorage();
        }
    }

    getTodayString() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Send email reminder
    async sendTaskReminder(tasks) {
        try {
            const taskList = tasks.map(task => 
                `• ${task.name} at ${this.formatTime(task.time)}${task.description ? ` - ${task.description}` : ''}`
            ).join('\n');

            const templateParams = {
                to_email: this.emailSettings.email,
                subject: `PlanMate - Today's Tasks (${tasks.length} tasks)`,
                message: `Hello!\n\nHere are your tasks for today:\n\n${taskList}\n\nGood luck with your studies!\n\nBest regards,\nPlanMate`,
                task_count: tasks.length
            };

            // Send email using EmailJS
            const response = await emailjs.send(
                'YOUR_SERVICE_ID', // Replace with your EmailJS service ID
                'YOUR_TEMPLATE_ID', // Replace with your EmailJS template ID
                templateParams
            );

            console.log('Email sent successfully:', response);
            this.showNotification('Task reminder sent to your email!', 'success');
        } catch (error) {
            console.error('Failed to send email:', error);
            this.showNotification('Failed to send email reminder', 'error');
        }
    }

    formatTime(timeString) {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    // Manual email sending for testing
    async sendTestEmail() {
        if (!this.emailSettings.email) {
            this.showNotification('Please enter your email address first', 'error');
            return;
        }

        const todayTasks = this.tasks.filter(task => 
            task.date === this.getTodayString() && !task.completed
        );

        if (todayTasks.length === 0) {
            this.showNotification('No tasks to send', 'info');
            return;
        }

        await this.sendTaskReminder(todayTasks);
    }
}

// Add CSS for notifications
const notificationStyles = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;

// Add notification styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Initialize the task manager when DOM is loaded
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    // Make taskManager globally available
    window.taskManager = taskManager;
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('editModal');
        if (modal.classList.contains('show')) {
            taskManager.closeModal();
        }
    }
    
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});

// Add some sample tasks if none exist
window.addEventListener('load', () => {
    if (taskManager.tasks.length === 0) {
        const sampleTasks = [
            {
                id: taskManager.generateId(),
                name: 'Welcome to PlanMate!',
                description: 'This is your first task. You can edit or delete it anytime.',
                date: new Date().toISOString().split('T')[0],
                time: '09:00',
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: taskManager.generateId(),
                name: 'Explore the features',
                description: 'Try adding, editing, and completing tasks to see how PlanMate works.',
                date: new Date().toISOString().split('T')[0],
                time: '10:30',
                completed: false,
                createdAt: new Date().toISOString()
            }
        ];
        
        taskManager.tasks = sampleTasks;
        taskManager.saveTasks();
        taskManager.renderTasks();
    }
});
