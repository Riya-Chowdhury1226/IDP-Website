// IELTS Interactive Features - Modern 2025 JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all IELTS interactive features
    initScoreAnimations();
    initFormatSelector();
    initBookingForm();
    initFAQAccordion();
    initScrollAnimations();
    initDatePicker();
    initLiveChat();
});

// Animate IELTS score bars on page load
function initScoreAnimations() {
    const scoreCard = document.querySelector('.ielts-score-card');
    if (!scoreCard) return;

    // Intersection Observer for score animation trigger
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateScoreBars();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(scoreCard);
}

function animateScoreBars() {
    const scoreFills = document.querySelectorAll('.score-fill');
    const scoreValues = document.querySelectorAll('.score-value');
    const overallBand = document.querySelector('.overall-band');

    scoreFills.forEach((fill, index) => {
        const targetWidth = fill.style.width;
        const targetScore = scoreValues[index].textContent;
        
        // Reset width for animation
        fill.style.width = '0%';
        
        // Animate width
        setTimeout(() => {
            fill.style.width = targetWidth;
        }, index * 200);

        // Animate score counting
        setTimeout(() => {
            animateCountUp(scoreValues[index], 0, parseFloat(targetScore), 1000);
        }, index * 200 + 500);
    });

    // Animate overall band score
    setTimeout(() => {
        if (overallBand) {
            animateCountUp(overallBand, 0, parseFloat(overallBand.textContent), 1500);
        }
    }, 2000);
}

function animateCountUp(element, start, end, duration) {
    const startTime = performance.now();
    const isDecimal = end % 1 !== 0;

    function updateCount(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentValue = start + (end - start) * easeOutCubic;
        
        element.textContent = isDecimal ? currentValue.toFixed(1) : Math.round(currentValue);
        
        if (progress < 1) {
            requestAnimationFrame(updateCount);
        } else {
            element.textContent = isDecimal ? end.toFixed(1) : end;
        }
    }

    requestAnimationFrame(updateCount);
}

// Test format selector functionality
function initFormatSelector() {
    const formatOptions = document.querySelectorAll('input[name="testFormat"]');
    const bookingForm = document.querySelector('.test-search-form');

    formatOptions.forEach(option => {
        option.addEventListener('change', function() {
            updateFormBasedOnFormat(this.value);
            addSelectionFeedback(this);
        });
    });
}

function updateFormBasedOnFormat(format) {
    const infoItems = document.querySelectorAll('.info-item');
    
    // Update test information based on format
    if (format === 'computer') {
        // Update result time info
        const resultInfo = document.querySelector('.info-item:nth-child(2) span');
        if (resultInfo) {
            resultInfo.textContent = '3-6 days';
            resultInfo.parentElement.parentElement.classList.add('highlight-update');
            setTimeout(() => {
                resultInfo.parentElement.parentElement.classList.remove('highlight-update');
            }, 1000);
        }
    } else if (format === 'paper') {
        const resultInfo = document.querySelector('.info-item:nth-child(2) span');
        if (resultInfo) {
            resultInfo.textContent = '13 days';
            resultInfo.parentElement.parentElement.classList.add('highlight-update');
            setTimeout(() => {
                resultInfo.parentElement.parentElement.classList.remove('highlight-update');
            }, 1000);
        }
    }
}

function addSelectionFeedback(selectedOption) {
    const formatCard = selectedOption.nextElementSibling;
    
    // Add ripple effect
    const ripple = document.createElement('div');
    ripple.className = 'selection-ripple';
    formatCard.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Enhanced booking form functionality
function initBookingForm() {
    const form = document.querySelector('.test-search-form');
    const locationSelect = document.getElementById('location');
    const testTypeSelect = document.getElementById('testType');
    const dateInput = document.getElementById('preferredDate');

    if (!form) return;

    // Set minimum date to today
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        
        // Set default date to 2 weeks from now
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 14);
        dateInput.value = defaultDate.toISOString().split('T')[0];
    }

    // Dynamic location filtering
    if (locationSelect) {
        locationSelect.addEventListener('change', function() {
            updateAvailableTestCenters(this.value);
        });
    }

    // Form submission handler
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleBookingSearch();
    });

    // Real-time validation
    const inputs = form.querySelectorAll('select, input');
    inputs.forEach(input => {
        input.addEventListener('change', validateBookingForm);
        input.addEventListener('blur', validateField);
    });
}

function updateAvailableTestCenters(city) {
    // Simulate loading test centers for selected city
    const loadingIndicator = createLoadingIndicator();
    const form = document.querySelector('.booking-form');
    form.appendChild(loadingIndicator);

    setTimeout(() => {
        loadingIndicator.remove();
        showTestCenterNotification(city);
    }, 1000);
}

function createLoadingIndicator() {
    const loader = document.createElement('div');
    loader.className = 'booking-loader';
    loader.innerHTML = `
        <div class="loader-content">
            <div class="loader-spinner"></div>
            <span>Finding test centers...</span>
        </div>
    `;
    return loader;
}

function showTestCenterNotification(city) {
    const notification = document.createElement('div');
    notification.className = 'test-center-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>Found 3 test centers in ${city}</span>
    `;
    
    const form = document.querySelector('.booking-form');
    form.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function validateBookingForm() {
    const form = document.querySelector('.test-search-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    const requiredFields = form.querySelectorAll('[required]');
    
    let isValid = true;
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
        }
    });
    
    submitBtn.disabled = !isValid;
    submitBtn.style.opacity = isValid ? '1' : '0.6';
}

function validateField(e) {
    const field = e.target;
    const fieldGroup = field.closest('.form-group');
    
    // Remove existing validation messages
    const existingMessage = fieldGroup.querySelector('.validation-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Validate field
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(fieldGroup, 'This field is required');
    } else if (field.type === 'date' && field.value) {
        const selectedDate = new Date(field.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showFieldError(fieldGroup, 'Please select a future date');
        } else {
            showFieldSuccess(fieldGroup);
        }
    } else if (field.value.trim()) {
        showFieldSuccess(fieldGroup);
    }
}

function showFieldError(fieldGroup, message) {
    const messageEl = document.createElement('div');
    messageEl.className = 'validation-message error';
    messageEl.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    fieldGroup.appendChild(messageEl);
    fieldGroup.classList.add('has-error');
}

function showFieldSuccess(fieldGroup) {
    const messageEl = document.createElement('div');
    messageEl.className = 'validation-message success';
    messageEl.innerHTML = `<i class="fas fa-check-circle"></i> Looks good!`;
    fieldGroup.appendChild(messageEl);
    fieldGroup.classList.remove('has-error');
    fieldGroup.classList.add('has-success');
}

function handleBookingSearch() {
    const form = document.querySelector('.test-search-form');
    const formData = new FormData(form);
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Show loading state
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = `
        <div class="btn-loading">
            <div class="loading-spinner"></div>
            <span>Searching...</span>
        </div>
    `;
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Show results
        showBookingResults(formData);
    }, 2000);
}

function showBookingResults(formData) {
    const resultsModal = createBookingResultsModal(formData);
    document.body.appendChild(resultsModal);
    
    setTimeout(() => {
        resultsModal.classList.add('show');
    }, 100);
}

function createBookingResultsModal(formData) {
    const modal = document.createElement('div');
    modal.className = 'booking-results-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeBookingModal()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h3>Available Test Dates</h3>
                <button class="modal-close" onclick="closeBookingModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="search-summary">
                    <p><strong>Location:</strong> ${formData.get('location')}</p>
                    <p><strong>Test Type:</strong> ${formData.get('testType')}</p>
                    <p><strong>Preferred Date:</strong> ${formData.get('preferredDate')}</p>
                </div>
                <div class="available-dates">
                    ${generateAvailableDates()}
                </div>
            </div>
        </div>
    `;
    return modal;
}

function generateAvailableDates() {
    const dates = [
        { date: '2025-09-15', time: '09:00 AM', seats: 8 },
        { date: '2025-09-22', time: '02:00 PM', seats: 12 },
        { date: '2025-09-29', time: '10:30 AM', seats: 5 },
        { date: '2025-10-06', time: '01:00 PM', seats: 15 }
    ];
    
    return dates.map(dateInfo => `
        <div class="date-option">
            <div class="date-info">
                <div class="date">${formatDate(dateInfo.date)}</div>
                <div class="time">${dateInfo.time}</div>
            </div>
            <div class="availability">
                <span class="seats">${dateInfo.seats} seats available</span>
                <button class="btn-select-date" onclick="selectTestDate('${dateInfo.date}', '${dateInfo.time}')">
                    Select Date
                </button>
            </div>
        </div>
    `).join('');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function closeBookingModal() {
    const modal = document.querySelector('.booking-results-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

function selectTestDate(date, time) {
    alert(`Great! You've selected ${formatDate(date)} at ${time}. Redirecting to payment...`);
    closeBookingModal();
}

// FAQ Accordion functionality
function initFAQAccordion() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // Close all other FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                faqItem.classList.add('active');
                
                // Smooth scroll to FAQ item
                setTimeout(() => {
                    faqItem.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'nearest' 
                    });
                }, 100);
            }
        });
    });
}

// Global FAQ toggle function for onclick handlers
window.toggleFAQ = function(button) {
    const faqItem = button.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    // Close all other FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem) {
            item.classList.remove('active');
        }
    });
    
    // Toggle current item
    faqItem.classList.toggle('active');
};

// Scroll animations for sections
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(`
        .advantage-card,
        .prep-option,
        .story-card,
        .quick-nav-item,
        .test-type
    `);

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Enhanced date picker functionality
function initDatePicker() {
    const dateInput = document.getElementById('preferredDate');
    if (!dateInput) return;

    // Disable past dates and weekends for IELTS tests
    dateInput.addEventListener('input', function() {
        const selectedDate = new Date(this.value);
        const dayOfWeek = selectedDate.getDay();
        
        // IELTS tests are typically on Saturdays (6) and some weekdays
        // For demo purposes, we'll allow all days except Sundays (0)
        if (dayOfWeek === 0) {
            showDateWarning('IELTS tests are not available on Sundays. Please select another date.');
            this.value = '';
        }
    });

    // Add visual feedback for date selection
    dateInput.addEventListener('change', function() {
        if (this.value) {
            this.classList.add('has-value');
            checkDateAvailability(this.value);
        } else {
            this.classList.remove('has-value');
        }
    });
}

function showDateWarning(message) {
    const warning = document.createElement('div');
    warning.className = 'date-warning';
    warning.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
    `;
    
    const dateInput = document.getElementById('preferredDate');
    const formGroup = dateInput.closest('.form-group');
    
    // Remove existing warnings
    const existingWarning = formGroup.querySelector('.date-warning');
    if (existingWarning) {
        existingWarning.remove();
    }
    
    formGroup.appendChild(warning);
    
    setTimeout(() => {
        warning.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        warning.classList.remove('show');
        setTimeout(() => warning.remove(), 300);
    }, 4000);
}

function checkDateAvailability(date) {
    const selectedDate = new Date(date);
    const today = new Date();
    const diffTime = selectedDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let availabilityMessage = '';
    let messageType = 'info';
    
    if (diffDays < 14) {
        availabilityMessage = 'Limited availability for dates less than 2 weeks away';
        messageType = 'warning';
    } else if (diffDays > 90) {
        availabilityMessage = 'Dates more than 3 months away may have limited availability';
        messageType = 'info';
    } else {
        availabilityMessage = 'Good availability expected for this date';
        messageType = 'success';
    }
    
    showAvailabilityMessage(availabilityMessage, messageType);
}

function showAvailabilityMessage(message, type) {
    const messageEl = document.createElement('div');
    messageEl.className = `availability-message ${type}`;
    messageEl.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    const dateInput = document.getElementById('preferredDate');
    const formGroup = dateInput.closest('.form-group');
    
    // Remove existing messages
    const existingMessage = formGroup.querySelector('.availability-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    formGroup.appendChild(messageEl);
    
    setTimeout(() => {
        messageEl.classList.add('show');
    }, 100);
}

// Live chat simulation
function initLiveChat() {
    const chatButtons = document.querySelectorAll('.help-option[href="#"]');
    
    chatButtons.forEach(button => {
        if (button.querySelector('i').classList.contains('fa-comments')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                openLiveChat();
            });
        }
    });
}

function openLiveChat() {
    const chatWidget = createChatWidget();
    document.body.appendChild(chatWidget);
    
    setTimeout(() => {
        chatWidget.classList.add('show');
        simulateChat();
    }, 100);
}

function createChatWidget() {
    const widget = document.createElement('div');
    widget.className = 'chat-widget';
    widget.innerHTML = `
        <div class="chat-header">
            <div class="chat-agent">
                <div class="agent-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div class="agent-info">
                    <div class="agent-name">Sarah</div>
                    <div class="agent-status">IELTS Expert</div>
                </div>
            </div>
            <button class="chat-close" onclick="closeLiveChat()">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="chat-messages" id="chatMessages">
            <div class="chat-message agent">
                <div class="message-content">
                    Hi! I'm Sarah, your IELTS expert. How can I help you today?
                </div>
                <div class="message-time">${getCurrentTime()}</div>
            </div>
        </div>
        <div class="chat-input-container">
            <input type="text" class="chat-input" placeholder="Type your message..." 
                   onkeypress="handleChatKeypress(event)">
            <button class="chat-send" onclick="sendChatMessage()">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    `;
    return widget;
}

function simulateChat() {
    const messages = [
        "I see you're interested in IELTS! What specific information would you like to know?",
        "I can help you with test dates, preparation materials, or answer any questions about the test format."
    ];
    
    setTimeout(() => {
        addChatMessage(messages[0], 'agent');
    }, 2000);
    
    setTimeout(() => {
        addChatMessage(messages[1], 'agent');
    }, 4000);
}

function addChatMessage(text, sender) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageEl = document.createElement('div');
    messageEl.className = `chat-message ${sender}`;
    messageEl.innerHTML = `
        <div class="message-content">${text}</div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    
    messagesContainer.appendChild(messageEl);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function getCurrentTime() {
    return new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

window.handleChatKeypress = function(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
};

window.sendChatMessage = function() {
    const input = document.querySelector('.chat-input');
    const message = input.value.trim();
    
    if (message) {
        addChatMessage(message, 'user');
        input.value = '';
        
        // Simulate agent response
        setTimeout(() => {
            const responses = [
                "Thanks for your question! Let me help you with that.",
                "That's a great question about IELTS. Here's what I can tell you...",
                "I'd be happy to provide more information about that topic.",
                "Would you like me to send you some preparation materials via email?"
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addChatMessage(randomResponse, 'agent');
        }, 1000 + Math.random() * 2000);
    }
};

window.closeLiveChat = function() {
    const chatWidget = document.querySelector('.chat-widget');
    if (chatWidget) {
        chatWidget.classList.remove('show');
        setTimeout(() => chatWidget.remove(), 300);
    }
};

// Smooth scrolling for navigation links
document.addEventListener('click', function(e) {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            const headerHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = targetElement.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    }
});

// Lazy loading for images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
initLazyLoading();

