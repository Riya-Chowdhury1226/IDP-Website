/**
 * Dashboard JavaScript Functionality
 */

class DashboardManager {
    constructor() {
        this.currentUser = null;
        this.dashboardData = {};
        this.init();
    }

    async init() {
        await this.loadUserData();
        await this.loadDashboardStats();
        this.setupEventListeners();
    }

    async loadUserData() {
        try {
            const response = await fetch('../api/auth_api.php?action=current_user');
            const result = await response.json();

            if (result.status === 'success' && result.data.user) {
                this.currentUser = result.data.user;
                this.updateUserInterface();
            } else {
                window.location.href = '../pages/login.html';
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    updateUserInterface() {
        if (!this.currentUser) return;

        const userNameElements = document.querySelectorAll('.user-name');
        userNameElements.forEach(el => {
            if (el) el.textContent = this.currentUser.first_name;
        });
    }

    async loadDashboardStats() {
        try {
            const response = await fetch('../api/dashboard.php');
            const result = await response.json();

            if (result.status === 'success') {
                this.dashboardData = result.data;
                this.updateStatCards();
            }
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    updateStatCards() {
        const stats = [
            { selector: '#applicationsCount', value: this.dashboardData.applicationsCount },
            { selector: '#enrolledCoursesCount', value: this.dashboardData.enrolledCoursesCount },
            { selector: '#profileCompletion', value: this.dashboardData.profileCompletion + '%' },
        ];

        stats.forEach(stat => {
            const element = document.querySelector(stat.selector);
            if (element) {
                element.textContent = stat.value;
            }
        });
    }

    setupEventListeners() {
        const logoutButton = document.getElementById('logoutButton');
        if (logoutButton) {
            logoutButton.addEventListener('click', this.logout.bind(this));
        }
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
    new DashboardManager();
});