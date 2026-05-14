/**
 * Authentication and Form Handling JavaScript
 */

// Utility function to get the correct base path
function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
        return '../';
    }
    return '';
}

class AuthFormManager {
    constructor() {
        this.baseUrl = getBasePath();
        this.apiUrl = this.baseUrl + 'api/auth_api.php';
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkAuth();
        this.updateUI();
    }

    async checkAuth() {
        try {
            const response = await fetch(`${this.apiUrl}?action=current_user`);
            const result = await response.json();

            if (result.status === 'success') {
                this.currentUser = result.data.user;
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    }

    updateUI() {
        // Legacy UI update disabled - HeaderManager now handles this globally
        return;
    }

    async logout() {
        // Delegate to global authManager if available
        if (window.authManager && typeof window.authManager.logout === 'function') {
            return window.authManager.logout();
        }
        // Fallback
        localStorage.removeItem('user');
        sessionStorage.clear();
        window.location.href = this.baseUrl + 'pages/login.html';
    }

    async register(data) {
        return this.performAuthAction('register', data);
    }

    async login(data) {
        return this.performAuthAction('login', data);
    }

    async forgotPassword(data) {
        return this.performAuthAction('forgot_password', data);
    }

    async resetPassword(data) {
        return this.performAuthAction('reset_password', data);
    }

    async performAuthAction(action, data) {
        try {
            const response = await fetch(`${this.apiUrl}?action=${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            return await response.json();
        } catch (error) {
            return { status: 'error', message: 'An unexpected error occurred.' };
        }
    }
}

class FormManager {
    constructor(authManager) {
        this.authManager = authManager;
        this.setupFormHandlers();
    }

    setupFormHandlers() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', this.handleLoginForm.bind(this));
        }

        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', this.handleSignupForm.bind(this));
        }

        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        if (forgotPasswordForm) {
            forgotPasswordForm.addEventListener('submit', this.handleForgotPasswordForm.bind(this));
        }

        const resetPasswordForm = document.getElementById('resetPasswordForm');
        if (resetPasswordForm) {
            resetPasswordForm.addEventListener('submit', this.handleResetPasswordForm.bind(this));
        }
    }

    async handleLoginForm(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        this.showFormLoading(form, true);
        const result = await this.authManager.login(data);
        this.showFormLoading(form, false);

        if (result.status === 'success') {
            window.location.href = this.authManager.baseUrl + 'pages/dashboard.html';
        } else {
            this.showFormErrors(form, { general: result.message });
        }
    }

    async handleSignupForm(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        this.showFormLoading(form, true);
        const result = await this.authManager.register(data);
        this.showFormLoading(form, false);

        if (result.status === 'success') {
            this.showFormSuccess(form, result.data.message);
            form.reset();
        } else {
            this.showFormErrors(form, result.message);
        }
    }

    async handleForgotPasswordForm(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        this.showFormLoading(form, true);
        const result = await this.authManager.forgotPassword(data);
        this.showFormLoading(form, false);

        if (result.status === 'success') {
            this.showFormSuccess(form, result.data.message);
            form.reset();
        } else {
            this.showFormErrors(form, { general: result.message });
        }
    }

    async handleResetPasswordForm(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const urlParams = new URLSearchParams(window.location.search);
        data.token = urlParams.get('token');

        this.showFormLoading(form, true);
        const result = await this.authManager.resetPassword(data);
        this.showFormLoading(form, false);

        if (result.status === 'success') {
            this.showFormSuccess(form, result.data.message);
            setTimeout(() => {
                window.location.href = this.authManager.baseUrl + 'pages/login.html';
            }, 3000);
        } else {
            this.showFormErrors(form, { general: result.message });
        }
    }

    showFormLoading(form, loading) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (!submitBtn) return;

        if (loading) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Submit';
        }
    }

    showFormSuccess(form, message) {
        this.clearFormMessages(form);
        const successDiv = document.createElement('div');
        successDiv.className = 'form-message success';
        successDiv.textContent = message;
        form.prepend(successDiv);
    }

    showFormErrors(form, errors) {
        this.clearFormMessages(form);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'form-message error';

        if (typeof errors === 'string') {
            errorDiv.textContent = errors;
        } else if (typeof errors === 'object') {
            errorDiv.textContent = Object.values(errors).join(', ');
        }

        form.prepend(errorDiv);
    }

    clearFormMessages(form) {
        const messages = form.querySelectorAll('.form-message');
        messages.forEach(message => message.remove());
    }
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    window.authFormManager = new AuthFormManager();
    window.formManager = new FormManager(window.authFormManager);
});

document.addEventListener('click', function (event) {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.getElementById('userDropdown');

    if (userMenu && dropdown && !userMenu.contains(event.target)) {
        dropdown.style.display = 'none';
    }
});