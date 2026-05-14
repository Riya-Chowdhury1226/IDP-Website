/**
 * Auth Manager - EduBridge BD
 * Handles authentication state, login, logout, and user session management
 */

class AuthManager {
    constructor() {
        this.user = null;
        this.isAuthenticated = false;
        this.apiBase = this.getApiBase();
        this.init();
    }

    getApiBase() {
        // Detect if we're in pages directory or root
        const path = window.location.pathname;
        if (path.includes('/pages/')) {
            return '../api';
        }
        return 'api';
    }

    async init() {
        await this.checkAuthStatus();
        this.updateUI();
        this.setupEventListeners();
    }

    async checkAuthStatus() {
        try {
            const response = await fetch(`${this.apiBase}/auth_api.php?action=current_user&_t=${Date.now()}`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Cache-Control': 'no-cache' }
            });
            const data = await response.json();

            if (data.status === 'success' && data.data && data.data.user) {
                this.user = data.data.user;
                this.isAuthenticated = true;
            } else {
                this.user = null;
                this.isAuthenticated = false;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.user = null;
            this.isAuthenticated = false;
        }
        return this.isAuthenticated;
    }

    updateUI() {
        // Update navigation buttons
        const loginBtns = document.querySelectorAll('[onclick="openLogin()"]');
        const signupBtns = document.querySelectorAll('[onclick="openSignup()"]');
        const userMenus = document.querySelectorAll('.user-profile-dropdown');
        const navActions = document.querySelectorAll('.nav-actions');

        if (this.isAuthenticated && this.user) {
            // Hide login/signup, show user menu
            loginBtns.forEach(btn => btn.style.display = 'none');
            signupBtns.forEach(btn => btn.style.display = 'none');

            // Update user names
            const userNameElements = document.querySelectorAll('#userName, #welcomeUserName, #dropdownUserName, .user-name-highlight');
            userNameElements.forEach(el => {
                if (el) el.textContent = this.user.first_name || 'User';
            });

            const emailElements = document.querySelectorAll('#userEmail');
            emailElements.forEach(el => {
                if (el) el.textContent = this.user.email || '';
            });

            // Show user dropdown in nav
            userMenus.forEach(menu => menu.style.display = 'block');

            // Update avatar
            const avatars = document.querySelectorAll('.user-avatar img, .avatar-img');
            avatars.forEach(img => {
                if (img) {
                    const name = encodeURIComponent(`${this.user.first_name} ${this.user.last_name || ''}`);
                    img.src = `https://ui-avatars.com/api/?name=${name}&background=6366f1&color=fff&size=40`;
                }
            });
        } else {
            // Show login/signup, hide user menu
            loginBtns.forEach(btn => btn.style.display = '');
            signupBtns.forEach(btn => btn.style.display = '');
            userMenus.forEach(menu => menu.style.display = 'none');
        }
    }

    setupEventListeners() {
        // Handle logout buttons
        const logoutBtns = document.querySelectorAll('.logout-btn, [onclick="logout()"]');
        logoutBtns.forEach(btn => {
            btn.removeAttribute('onclick');
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        });
    }

    async login(email, password, rememberMe = false) {
        try {
            const response = await fetch(`${this.apiBase}/auth_api.php?action=login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ email, password, remember_me: rememberMe })
            });

            const data = await response.json();

            if (data.status === 'success') {
                this.user = data.data.user;
                this.isAuthenticated = true;
                this.updateUI();
                return { success: true, user: this.user };
            } else {
                return { success: false, error: data.message || 'Login failed' };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, error: 'Connection error. Please try again.' };
        }
    }

    async register(userData) {
        try {
            const response = await fetch(`${this.apiBase}/auth_api.php?action=register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (data.status === 'success') {
                return { success: true, message: data.data.message || 'Registration successful!' };
            } else {
                return { success: false, error: data.message || 'Registration failed' };
            }
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, error: 'Connection error. Please try again.' };
        }
    }

    async logout() {
        try {
            // Show loading state on any logout buttons
            const logoutBtns = document.querySelectorAll('.logout-btn, .logout-item, [onclick*="logout"]');
            logoutBtns.forEach(btn => {
                if (btn.tagName === 'BUTTON' || btn.tagName === 'A') {
                    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
                    btn.style.pointerEvents = 'none';
                }
            });

            const response = await fetch(`${this.apiBase}/auth_api.php?action=logout`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });

            const data = await response.json();

            // Clear ALL local state regardless of response
            this.user = null;
            this.isAuthenticated = false;

            // Clear ALL stored data thoroughly
            localStorage.removeItem('user');
            localStorage.removeItem('idp-user-progress');
            localStorage.removeItem('idp-wishlist');
            sessionStorage.removeItem('user');
            sessionStorage.clear();

            // Calculate correct redirect path
            const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';

            // Redirect to login page
            window.location.href = basePath + 'login.html';

            return { success: true };
        } catch (error) {
            console.error('Logout error:', error);

            // Still clear local state and redirect even on error
            this.user = null;
            this.isAuthenticated = false;
            localStorage.removeItem('user');
            sessionStorage.clear();

            // Calculate correct redirect path
            const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';
            window.location.href = basePath + 'login.html';

            return { success: false, error: 'Logout error' };
        }
    }

    async forgotPassword(email) {
        try {
            const response = await fetch(`${this.apiBase}/auth_api.php?action=forgot_password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();
            return data.status === 'success'
                ? { success: true, message: data.data.message }
                : { success: false, error: data.message };
        } catch (error) {
            return { success: false, error: 'Connection error' };
        }
    }

    getUser() {
        return this.user;
    }

    isLoggedIn() {
        return this.isAuthenticated;
    }
}

// Global instance
const authManager = new AuthManager();

// Global helper functions for backward compatibility
function openLogin() {
    const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';
    window.location.href = basePath + 'login.html';
}

function openSignup() {
    const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';
    window.location.href = basePath + 'signup.html';
}

async function logout() {
    await authManager.logout();
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdownMenu');
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('userDropdownMenu');
    const toggle = document.querySelector('.user-avatar');
    if (dropdown && toggle && !toggle.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthManager, authManager };
}