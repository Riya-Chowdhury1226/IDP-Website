/**
 * Professional Notifications System for EduBridge
 * Replaces standard browser alerts with elegant, customized notifications
 */

// Store original alert function
window._originalAlert = window.alert;

// Override the alert function with a professional notification system
window.alert = function(message) {
    // Check if this is a debug/test message
    if (message && (
        message.includes('JavaScript is working') || 
        message.includes('Check console') ||
        message.includes('test') ||
        message.includes('localhost says')
    )) {
        // Ignore debug messages completely
        console.log("Debug message suppressed:", message);
        return;
    }
    
    // Create professional notification for actual messages
    showProfessionalNotification(message);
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
    
    // Determine notification type based on content
    let notificationType = 'info';
    if (message.toLowerCase().includes('success') || message.toLowerCase().includes('completed')) {
        notificationType = 'success';
    } else if (message.toLowerCase().includes('fail') || message.toLowerCase().includes('error')) {
        notificationType = 'error';
    } else if (message.toLowerCase().includes('warning') || message.toLowerCase().includes('caution')) {
        notificationType = 'warning';
    }
    
    const style = styles[type] || styles[notificationType];
    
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

// Initialize by suppressing any startup debug alerts
document.addEventListener('DOMContentLoaded', function() {
    // Hide any existing alerts that might be showing
    if (window.localStorage) {
        window.localStorage.setItem('hideDebugAlerts', 'true');
    }
    
    // Add custom CSS for notifications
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