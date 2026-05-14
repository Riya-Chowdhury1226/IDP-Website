/**
 * Global Logout Utility
 * Can be included in any page that needs logout functionality
 */

// Utility function to get the correct base path
function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
        return '../';
    }
    return '';
}

class LogoutManager {
    constructor() {
        this.isLoggingOut = false;
    }

    /**
     * Perform logout with enhanced security and user feedback
     */
    async performLogout(options = {}) {
        const {
            confirmMessage = 'Are you sure you want to logout?',
            redirectUrl = 'login.html',
            showLoadingState = true,
            clearStorage = true,
            buttonSelector = '.logout-btn, .logout-item'
        } = options;

        // Prevent multiple logout attempts
        if (this.isLoggingOut) {
            return;
        }

        // Custom confirmation dialog if professional notifications available
        if (typeof showProfessionalNotification === 'function') {
            // For now, still use the built-in confirm until we have a custom dialog implementation
            if (!confirm(confirmMessage)) {
                return;
            }
        } else if (!confirm(confirmMessage)) {
            return;
        }

        this.isLoggingOut = true;

        try {
            // Show loading state
            if (showLoadingState) {
                this.showLoadingState(buttonSelector);
            }

            // Make logout request
            const response = await fetch('../api/auth_api.php?action=logout', {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            console.log('Logout response:', result);

            if (result.success) {
                // Clear client-side storage
                if (clearStorage) {
                    this.clearClientStorage();
                }

                // Show success message (optional)
                this.showSuccessMessage('Logged out successfully!');

                // Small delay to show success message
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 800);

            } else {
                throw new Error(result.errors?.general || 'Logout failed');
            }

        } catch (error) {
            console.error('Logout error:', error);
            this.showErrorMessage('Logout failed: ' + error.message);
            this.resetButtonState(buttonSelector);
        } finally {
            // Reset logout flag after a delay
            setTimeout(() => {
                this.isLoggingOut = false;
            }, 2000);
        }
    }

    /**
     * Show loading state on logout button
     */
    showLoadingState(buttonSelector) {
        const buttons = document.querySelectorAll(buttonSelector);
        buttons.forEach(btn => {
            btn.disabled = true;
            const originalContent = btn.innerHTML;
            btn.setAttribute('data-original-content', originalContent);
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Logging out...</span>';
        });
    }

    /**
     * Reset button state
     */
    resetButtonState(buttonSelector) {
        const buttons = document.querySelectorAll(buttonSelector);
        buttons.forEach(btn => {
            btn.disabled = false;
            const originalContent = btn.getAttribute('data-original-content');
            if (originalContent) {
                btn.innerHTML = originalContent;
                btn.removeAttribute('data-original-content');
            } else {
                btn.innerHTML = '<i class="fas fa-sign-out-alt"></i> <span>Logout</span>';
            }
        });
    }

    /**
     * Clear all client-side storage
     */
    clearClientStorage() {
        try {
            localStorage.clear();
            sessionStorage.clear();
            
            // Clear any custom storage keys
            const keysToRemove = ['user_data', 'auth_token', 'session_data'];
            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
                sessionStorage.removeItem(key);
            });
            
            console.log('Client storage cleared');
        } catch (error) {
            console.warn('Error clearing storage:', error);
        }
    }

    /**
     * Show success message
     */
    showSuccessMessage(message) {
        this.showToast(message, 'success');
    }

    /**
     * Show error message
     */
    showErrorMessage(message) {
        this.showToast(message, 'error');
    }

    /**
     * Generic toast notification
     */
    showToast(message, type = 'info') {
        // Try to use professional notification system if available
        if (typeof showProfessionalNotification === 'function') {
            showProfessionalNotification(message, type);
            return;
        }
        
        // Try to use existing toast system if available
        if (typeof showToast === 'function') {
            showToast(message, type);
            return;
        }

        // Fallback to console
        if (type === 'error') {
            console.error('Error: ' + message);
        } else {
            console.log(message);
        }
    }

    /**
     * Force logout (for expired sessions, etc.)
     */
    async forceLogout(reason = 'Session expired') {
        console.log('Force logout triggered:', reason);
        
        this.clearClientStorage();
        
        // Try to call logout API without confirmation
        try {
            await fetch('../api/auth_api.php?action=logout', {
                method: 'GET',
                credentials: 'same-origin'
            });
        } catch (error) {
            console.warn('Could not call logout API during force logout:', error);
        }
        
        // Redirect to login
        window.location.href = getBasePath() + 'pages/login.html?reason=' + encodeURIComponent(reason);
    }
}

// Create global instance
const logoutManager = new LogoutManager();

// Global logout function for backward compatibility
function logout(options = {}) {
    return logoutManager.performLogout(options);
}

// Auto-logout on session expiry detection
window.addEventListener('beforeunload', () => {
    // Optional: Perform cleanup on page unload
});

// Listen for authentication errors that might indicate expired session
document.addEventListener('DOMContentLoaded', () => {
    // Set up interceptor for fetch requests to detect auth failures
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
        const response = await originalFetch(...args);
        
        // Check for authentication failures
        if (response.status === 401) {
            console.log('Authentication failed - possible session expiry');
            // Optional: Auto force logout on 401
            // logoutManager.forceLogout('Session expired');
        }
        
        return response;
    };
});

console.log('Logout Manager initialized');

