/**
 * Applications Page JavaScript Functionality
 */

class ApplicationManager {
    constructor() {
        this.currentUser = null;
        this.applications = [];
        this.apiUrl = '../api/applications.php';
        this.init();
    }

    async init() {
        await this.loadUserData();
        await this.loadApplications();
        this.setupEventListeners();
        this.renderApplications();
    }

    async loadUserData() {
        try {
            const response = await fetch('../api/auth_api.php?action=current_user');
            const result = await response.json();

            if (result.status === 'success' && result.data.user) {
                this.currentUser = result.data.user;
            } else {
                window.location.href = '../pages/login.html';
            }
        } catch (error) {
            this.showToast('Failed to load user data', 'error');
        }
    }

    async loadApplications() {
        try {
            const response = await fetch(this.apiUrl);
            const result = await response.json();

            if (result.status === 'success') {
                this.applications = result.data;
            } else {
                this.showToast(result.message, 'error');
            }
        } catch (error) {
            this.showToast('Failed to load applications', 'error');
        }
    }

    renderApplications() {
        const applicationList = document.getElementById('applicationList');
        if (!applicationList) return;

        applicationList.innerHTML = this.applications.map(app => this.createApplicationItem(app)).join('');
    }

    createApplicationItem(app) {
        return `
            <div class="application-item">
                <h3>${app.university}</h3>
                <p>${app.course}</p>
                <p>${app.country}</p>
                <p>${app.status}</p>
                <button onclick="applicationManager.editApplication(${app.id})">Edit</button>
                <button onclick="applicationManager.deleteApplication(${app.id})">Delete</button>
            </div>
        `;
    }

    setupEventListeners() {
        const createApplicationForm = document.getElementById('createApplicationForm');
        if (createApplicationForm) {
            createApplicationForm.addEventListener('submit', this.createApplication.bind(this));
        }
    }

    async createApplication(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.status === 'success') {
                this.showToast(result.message, 'success');
                await this.loadApplications();
                this.renderApplications();
                form.reset();
            } else {
                this.showToast(result.message, 'error');
            }
        } catch (error) {
            this.showToast('Failed to create application', 'error');
        }
    }

    async editApplication(id) {
        // For simplicity, we will just update the status
        const newStatus = prompt('Enter new status:');
        if (!newStatus) return;

        const application = this.applications.find(app => app.id === id);

        try {
            const response = await fetch(`${this.apiUrl}?id=${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ...application, status: newStatus })
            });

            const result = await response.json();

            if (result.status === 'success') {
                this.showToast(result.message, 'success');
                await this.loadApplications();
                this.renderApplications();
            } else {
                this.showToast(result.message, 'error');
            }
        } catch (error) {
            this.showToast('Failed to update application', 'error');
        }
    }

    async deleteApplication(id) {
        if (!confirm('Are you sure you want to delete this application?')) return;

        try {
            const response = await fetch(`${this.apiUrl}?id=${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (result.status === 'success') {
                this.showToast(result.message, 'success');
                await this.loadApplications();
                this.renderApplications();
            } else {
                this.showToast(result.message, 'error');
            }
        } catch (error) {
            this.showToast('Failed to delete application', 'error');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    async logout() {
        // Delegate to global authManager if available
        if (window.authManager && typeof window.authManager.logout === 'function') {
            return window.authManager.logout();
        }
        // Fallback: directly clear and redirect
        localStorage.removeItem('user');
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    window.applicationManager = new ApplicationManager();
});

// Global logout function
function logout() {
    if (window.applicationManager) {
        window.applicationManager.logout();
    }
}