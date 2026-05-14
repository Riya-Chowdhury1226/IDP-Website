/**
 * EduBridge Core Utilities
 * Contains core functionality used across the entire site
 */

// Debug Mode Control - Set to false for production environments
window.EDUBRIDGE_DEBUG_MODE = false;

// Store original alert function
window._originalAlert = window.alert;

// Override the alert function with our professional notification system
window.alert = function(message) {
    // Filter out test/debug messages
    if (message && (
        message.includes('JavaScript is working') || 
        message.includes('Check console') ||
        message.includes('localhost says') ||
        message.includes('test') ||
        (message.toLowerCase().includes('debug') && window.EDUBRIDGE_DEBUG_MODE === false)
    )) {
        // Suppress debug messages in production
        console.log("Debug message suppressed:", message);
        return;
    }
    
    // Use professional notifications for everything else
    showProfessionalNotification(message, detectNotificationType(message));
};

// Professional notification display
function showProfessionalNotification(message, type = 'info') {
    // Define notification styles based on type
    const styles = {
        success: {
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            icon: '<i class="fas fa-check-circle"></i>'
        },
        error: {
            background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
            icon: '<i class="fas fa-exclamation-circle"></i>'
        },
        info: {
            background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
            icon: '<i class="fas fa-info-circle"></i>'
        },
        warning: {
            background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
            icon: '<i class="fas fa-exclamation-triangle"></i>'
        }
    };
    
    const style = styles[type] || styles.info;
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'edubridge-notification';
    notification.style.cssText = `
        position: fixed;
        top: 30px;
        right: 30px;
        background: ${style.background};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        z-index: 10001;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 300px;
        max-width: 450px;
        transform: translateX(120%);
        transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        font-family: 'Inter', sans-serif;
    `;
    
    // Create notification content
    notification.innerHTML = `
        <div class="notification-icon" style="font-size: 24px; opacity: 0.9;">
            ${style.icon}
        </div>
        <div class="notification-content" style="flex: 1;">
            <div class="notification-message" style="font-weight: 500; margin-bottom: 2px;">
                ${message}
            </div>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; opacity: 0.7; font-size: 18px; padding: 0; margin: 0; transition: opacity 0.2s;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 50);
    
    // Auto-hide after delay
    setTimeout(() => {
        notification.style.transform = 'translateX(120%)';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Detect notification type based on message content
function detectNotificationType(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('success') || 
        lowerMessage.includes('completed') || 
        lowerMessage.includes('created') ||
        lowerMessage.includes('updated') ||
        lowerMessage.includes('saved')) {
        return 'success';
    }
    
    if (lowerMessage.includes('error') || 
        lowerMessage.includes('fail') || 
        lowerMessage.includes('invalid') ||
        lowerMessage.includes('unable to') ||
        lowerMessage.includes('cannot')) {
        return 'error';
    }
    
    if (lowerMessage.includes('warning') || 
        lowerMessage.includes('caution') ||
        lowerMessage.includes('attention') ||
        lowerMessage.includes('notice')) {
        return 'warning';
    }
    
    return 'info';
}

// Initialize by suppressing browser alerts on page load
document.addEventListener('DOMContentLoaded', function() {
    // Suppress any existing localhost prompts or alerts
    if (window.localStorage) {
        window.localStorage.setItem('hideDebugAlerts', 'true');
    }
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes notification-fade-in {
            from { opacity: 0; transform: translateX(40px); }
            to { opacity: 1; transform: translateX(0); }
        }
        
        .edubridge-notification {
            animation: notification-fade-in 0.3s forwards;
        }
    `;
    document.head.appendChild(style);
});

// Utility to check if a string is a valid URL
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

// Utility to format dates consistently
function formatDate(date) {
    if (!(date instanceof Date)) {
        date = new Date(date);
    }
    
    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Export utilities for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showProfessionalNotification,
        detectNotificationType,
        isValidUrl,
        formatDate
    };
}