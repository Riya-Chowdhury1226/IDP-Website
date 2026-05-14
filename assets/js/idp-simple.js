// Enhanced IDP Website JavaScript with Gamification

// Utility function: Debounce (global scope)
function debounce(func, wait) {
    let timeout;
    return function () {
        const context = this;
        const args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(function () {
            func.apply(context, args);
        }, wait);
    };
}

document.addEventListener('DOMContentLoaded', function () {

    // Initialize wishlist from localStorage
    let wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');
    updateWishlistCount();

    // Initialize user progress
    initializeUserProgress();

    // Check for achievements
    checkAchievements();

    // Initialize progressive web app features
    initializePWAFeatures();

    // Filter functionality for course pages
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function () {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Add interactive feedback
            createRippleEffect(this, event);
            trackUserAction('filter_used', { filter: this.textContent });
        });
    });

    // Enhanced smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                // Add tracking
                trackUserAction('navigation_click', { target: targetId });
            }
        });
    });

    // Enhanced form validations
    // Skip gamification for auth pages entirely (login, signup, password-reset)
    const currentPage = window.location.pathname.toLowerCase();
    const isAuthPage = currentPage.includes('login') ||
        currentPage.includes('signup') ||
        currentPage.includes('register') ||
        currentPage.includes('password-reset');

    // Only add form tracking on non-auth pages
    if (!isAuthPage) {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', function (e) {
                if (!validateForm(this)) {
                    e.preventDefault();
                } else {
                    trackUserAction('form_submitted', { form: this.id || 'unnamed' });
                }
            });
        });
    }


    // Smart search functionality with suggestions
    const searchInputs = document.querySelectorAll('.search-input, .ai-search-input');
    searchInputs.forEach(input => {
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
                trackUserAction('search_performed', { query: this.value });
            }
        });

        // Add search suggestions
        input.addEventListener('input', debounce(function () {
            showSearchSuggestions(this);
        }, 300));
    });

    // Navigation active state
    updateActiveNavigation();

    // Initialize animations with intersection observer
    initializeAnimations();

    // Initialize scroll-based animations
    initializeScrollAnimations();

    // Initialize keyboard shortcuts
    initializeKeyboardShortcuts();
});

// User Progress and Gamification System
function initializeUserProgress() {
    let userProgress = JSON.parse(localStorage.getItem('idp-user-progress') || '{}');

    if (!userProgress.level) {
        userProgress = {
            level: 1,
            experience: 0,
            achievements: [],
            badges: [],
            streakDays: 0,
            lastVisit: new Date().toDateString(),
            actions: {
                searchesPerformed: 0,
                coursesViewed: 0,
                universitiesCompared: 0,
                calculationsUsed: 0,
                timelinesCreated: 0
            }
        };
        localStorage.setItem('idp-user-progress', JSON.stringify(userProgress));
    }

    // Check for daily streak
    checkDailyStreak(userProgress);

    // Update progress display if element exists
    updateProgressDisplay(userProgress);
}

function trackUserAction(action, metadata = {}) {
    let userProgress = JSON.parse(localStorage.getItem('idp-user-progress') || '{}');

    // Award experience points
    const experiencePoints = {
        search_performed: 5,
        course_viewed: 3,
        university_compared: 10,
        calculation_used: 15,
        timeline_created: 20,
        form_submitted: 10,
        wishlist_added: 5,
        navigation_click: 1,
        filter_used: 2
    };

    const points = experiencePoints[action] || 1;
    userProgress.experience += points;

    // Update action counters
    if (action === 'search_performed') userProgress.actions.searchesPerformed++;
    if (action === 'course_viewed') userProgress.actions.coursesViewed++;
    if (action === 'university_compared') userProgress.actions.universitiesCompared++;
    if (action === 'calculation_used') userProgress.actions.calculationsUsed++;
    if (action === 'timeline_created') userProgress.actions.timelinesCreated++;

    // Check for level up
    const newLevel = Math.floor(userProgress.experience / 100) + 1;
    if (newLevel > userProgress.level) {
        userProgress.level = newLevel;
        showLevelUpNotification(newLevel);
    }

    localStorage.setItem('idp-user-progress', JSON.stringify(userProgress));
    checkAchievements();

    // Show experience gained animation
    if (points > 1) {
        showExperienceGained(points);
    }
}

function checkAchievements() {
    const userProgress = JSON.parse(localStorage.getItem('idp-user-progress') || '{}');
    const achievements = [
        {
            id: 'first_search',
            name: 'Explorer',
            description: 'Performed your first search',
            condition: () => userProgress.actions.searchesPerformed >= 1,
            badge: ''
        },
        {
            id: 'course_enthusiast',
            name: 'Course Enthusiast',
            description: 'Viewed 10 different courses',
            condition: () => userProgress.actions.coursesViewed >= 10,
            badge: '<i class="fas fa-book"></i>'
        },
        {
            id: 'comparison_master',
            name: 'Comparison Master',
            description: 'Compared 5 universities',
            condition: () => userProgress.actions.universitiesCompared >= 5,
            badge: '<i class="fas fa-balance-scale"></i>ï¸'
        },
        {
            id: 'calculator_pro',
            name: 'Calculator Pro',
            description: 'Used cost calculator 3 times',
            condition: () => userProgress.actions.calculationsUsed >= 3,
            badge: ''
        },
        {
            id: 'planner',
            name: 'Master Planner',
            description: 'Created your first timeline',
            condition: () => userProgress.actions.timelinesCreated >= 1,
            badge: '<i class="fas fa-calendar"></i>'
        },
        {
            id: 'week_streak',
            name: 'Weekly Warrior',
            description: 'Visited 7 days in a row',
            condition: () => userProgress.streakDays >= 7,
            badge: '<i class="fas fa-fire"></i>'
        },
        {
            id: 'level_5',
            name: 'Rising Star',
            description: 'Reached Level 5',
            condition: () => userProgress.level >= 5,
            badge: '<i class="fas fa-star"></i>­'
        }
    ];

    achievements.forEach(achievement => {
        if (achievement.condition() && !userProgress.achievements.includes(achievement.id)) {
            userProgress.achievements.push(achievement.id);
            showAchievementUnlocked(achievement);
        }
    });

    localStorage.setItem('idp-user-progress', JSON.stringify(userProgress));
}

function showAchievementUnlocked(achievement) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
        color: white;
        padding: 20px 24px;
        border-radius: 16px;
        box-shadow: 0 10px 30px rgba(245, 158, 11, 0.3);
        z-index: 10001;
        transform: translateX(100%);
        transition: transform 0.5s ease;
        max-width: 320px;
        animation: achievementPulse 0.5s ease-out;
    `;

    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <div style="font-size: 2rem;">${achievement.badge}</div>
            <div>
                <h4 style="margin: 0 0 4px 0; font-weight: 700;">Achievement Unlocked!</h4>
                <h5 style="margin: 0 0 4px 0; font-weight: 600;">${achievement.name}</h5>
                <p style="margin: 0; font-size: 0.9rem; opacity: 0.9;">${achievement.description}</p>
            </div>
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 500);
    }, 4000);

    // Add celebration confetti effect
    createConfettiEffect();
}

function showLevelUpNotification(level) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
        color: white;
        padding: 40px;
        border-radius: 24px;
        box-shadow: 0 20px 60px rgba(139, 92, 246, 0.4);
        z-index: 10002;
        text-align: center;
        animation: levelUpAnimation 0.8s ease-out;
    `;

    notification.innerHTML = `
        <div style="font-size: 4rem; margin-bottom: 16px;"></div>
        <h2 style="margin: 0 0 8px 0; font-size: 2rem; font-weight: 800;">Level Up!</h2>
        <p style="margin: 0 0 20px 0; font-size: 1.2rem;">You've reached Level ${level}</p>
        <button onclick="this.parentElement.remove()" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600;">
            Awesome!
        </button>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function showExperienceGained(points) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: linear-gradient(135deg, #10B981 0%, #059669 100%);
        color: white;
        padding: 12px 20px;
        border-radius: 12px;
        z-index: 10001;
        font-weight: 600;
        transform: translateX(100%);
        transition: all 0.3s ease;
        animation: experienceGain 0.5s ease-out;
    `;

    notification.innerHTML = `+${points} XP`;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 1500);
}

function checkDailyStreak(userProgress) {
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    if (userProgress.lastVisit === yesterdayStr) {
        userProgress.streakDays++;
        showNotification(`<i class="fas fa-fire"></i> Day ${userProgress.streakDays} streak!`, 'success');
    } else if (userProgress.lastVisit !== today) {
        userProgress.streakDays = 1;
    }

    userProgress.lastVisit = today;
    localStorage.setItem('idp-user-progress', JSON.stringify(userProgress));
}

// Update progress display in UI (if elements exist)
function updateProgressDisplay(userProgress) {
    // Update level display
    const levelDisplay = document.getElementById('user-level');
    if (levelDisplay) {
        levelDisplay.textContent = userProgress.level || 1;
    }

    // Update experience display
    const expDisplay = document.getElementById('user-experience');
    if (expDisplay) {
        expDisplay.textContent = userProgress.experience || 0;
    }

    // Update streak display
    const streakDisplay = document.getElementById('user-streak');
    if (streakDisplay) {
        streakDisplay.textContent = userProgress.streakDays || 0;
    }

    // Update progress bar if exists
    const progressBar = document.getElementById('experience-bar');
    if (progressBar) {
        const expInCurrentLevel = (userProgress.experience || 0) % 100;
        progressBar.style.width = expInCurrentLevel + '%';
    }
}

// Ripple effect for interactive elements
function createRippleEffect(element, event) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
}

// Search suggestions
function showSearchSuggestions(input) {
    const query = input.value.toLowerCase();
    if (query.length < 2) return;

    const suggestions = [
        'Computer Science', 'Business Administration', 'Medicine', 'Engineering',
        'Data Science', 'Artificial Intelligence', 'Psychology', 'Economics',
        'Harvard University', 'MIT', 'Stanford', 'Oxford', 'Cambridge'
    ].filter(item => item.toLowerCase().includes(query));

    if (suggestions.length === 0) return;

    let suggestionBox = document.getElementById('search-suggestions');
    if (!suggestionBox) {
        suggestionBox = document.createElement('div');
        suggestionBox.id = 'search-suggestions';
        suggestionBox.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 2px solid #8B5CF6;
            border-top: none;
            border-radius: 0 0 12px 12px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
        `;
        input.parentElement.style.position = 'relative';
        input.parentElement.appendChild(suggestionBox);
    }

    suggestionBox.innerHTML = suggestions.slice(0, 5).map(suggestion => `
        <div style="padding: 12px 16px; cursor: pointer; transition: background 0.3s ease;" 
             onmouseover="this.style.background='#F9F9F9'" 
             onmouseout="this.style.background='white'"
             onclick="selectSuggestion('${suggestion}', '${input.id}')">
            ${suggestion}
        </div>
    `).join('');

    // Hide suggestions when clicking outside
    document.addEventListener('click', function (e) {
        if (!input.contains(e.target) && !suggestionBox.contains(e.target)) {
            suggestionBox.remove();
        }
    }, { once: true });
}

function selectSuggestion(suggestion, inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.value = suggestion;
        performSearch(suggestion);
    }
    document.getElementById('search-suggestions')?.remove();
}

// Progressive Web App Features
function initializePWAFeatures() {
    // Check if device supports PWA
    if ('serviceWorker' in navigator) {
        // Service worker registration disabled - sw.js not available
        // navigator.serviceWorker.register('/sw.js').catch(console.error);
    }

    // Add to home screen prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallBanner();
    });
}

function showInstallBanner() {
    const banner = document.createElement('div');
    banner.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        right: 20px;
        background: linear-gradient(135deg, #8B5CF6 0%, #A855F7 100%);
        color: white;
        padding: 16px 20px;
        border-radius: 16px;
        box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
        z-index: 10000;
        display: flex;
        justify-content: space-between;
        align-items: center;
        animation: slideUp 0.5s ease-out;
    `;

    banner.innerHTML = `
        <div>
            <h4 style="margin: 0 0 4px 0; font-weight: 700;">Install IDP App</h4>
            <p style="margin: 0; font-size: 0.9rem; opacity: 0.9;">Get quick access to your study abroad tools</p>
        </div>
        <div>
            <button onclick="this.parentElement.parentElement.remove()" style="background: rgba(255,255,255,0.2); color: white; border: none; padding: 8px 12px; border-radius: 8px; margin-right: 8px; cursor: pointer;">
                Later
            </button>
            <button onclick="installPWA()" style="background: white; color: #8B5CF6; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer;">
                Install
            </button>
        </div>
    `;

    document.body.appendChild(banner);
}

// Keyboard shortcuts
function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
        // Ctrl/Cmd + K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.querySelector('.search-input, .ai-search-input');
            if (searchInput) {
                searchInput.focus();
                showNotification('Tip: Use Ctrl+K to quickly access search', 'info');
            }
        }


    });
}

// Enhanced scroll animations
function initializeScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');

                // Add staggered animation for child elements
                const children = entry.target.querySelectorAll('.course-card, .destination-card, .story-card');
                children.forEach((child, index) => {
                    setTimeout(() => {
                        child.style.opacity = '1';
                        child.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
        });
    }, { threshold: 0.1 });

    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Confetti effect for achievements
function createConfettiEffect() {
    const colors = ['#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 8px;
            height: 8px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            top: -10px;
            left: ${Math.random() * 100}vw;
            z-index: 10003;
            animation: confettiFall ${2 + Math.random() * 3}s ease-out forwards;
            transform: rotate(${Math.random() * 360}deg);
        `;

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 5000);
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to { transform: scale(4); opacity: 0; }
    }
    
    @keyframes achievementPulse {
        0% { transform: translateX(100%) scale(0.8); }
        50% { transform: translateX(0) scale(1.05); }
        100% { transform: translateX(0) scale(1); }
    }
    
    @keyframes levelUpAnimation {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
        50% { transform: translate(-50%, -50%) scale(1.1); }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
    
    @keyframes experienceGain {
        0% { transform: translateX(100%) translateY(20px); opacity: 0; }
        100% { transform: translateX(0) translateY(0); opacity: 1; }
    }
    
    @keyframes slideUp {
        from { transform: translateY(100%); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }
    
    @keyframes confettiFall {
        from { transform: translateY(-100vh) rotate(0deg); }
        to { transform: translateY(100vh) rotate(720deg); }
    }
    
    .animate-in {
        animation: fadeInUp 0.8s ease-out forwards;
    }
`;
document.head.appendChild(style);

// Wishlist functionality
function toggleWishlist(button) {
    const courseCard = button.closest('.course-card');
    if (!courseCard) return;

    const courseTitle = courseCard.querySelector('h3').textContent;
    const university = courseCard.querySelector('.university').textContent;
    const heartIcon = button.querySelector('i');

    const courseData = {
        title: courseTitle,
        university: university,
        id: generateCourseId(courseTitle, university)
    };

    let wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');
    const existingIndex = wishlist.findIndex(item => item.id === courseData.id);

    if (existingIndex > -1) {
        // Remove from wishlist
        wishlist.splice(existingIndex, 1);
        heartIcon.classList.remove('fas');
        heartIcon.classList.add('far');
        button.classList.remove('active');
    } else {
        // Add to wishlist
        wishlist.push(courseData);
        heartIcon.classList.remove('far');
        heartIcon.classList.add('fas');
        button.classList.add('active');
    }

    localStorage.setItem('idp-wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
}

function updateWishlistCount() {
    const wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');
    const wishlistButtons = document.querySelectorAll('[onclick="openWishlist()"]');
    wishlistButtons.forEach(button => {
        const text = button.innerHTML;
        button.innerHTML = text.replace(/\(\d+\)/, `(${wishlist.length})`);
    });
}

function openWishlist() {
    const wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');

    if (wishlist.length === 0) {
        showProfessionalNotification('Your wishlist is empty. Start adding courses you\'re interested in!', 'info');
        return;
    }

    let wishlistHTML = '<div style="max-width: 500px; margin: 20px auto; padding: 20px; background: white; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">';
    wishlistHTML += '<h2 style="text-align: center; margin-bottom: 20px; color: #1a1a1a;">Your Wishlist</h2>';

    wishlist.forEach((item, index) => {
        wishlistHTML += `
            <div style="padding: 15px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0 0 5px 0; color: #1a1a1a;">${item.title}</h4>
                    <p style="margin: 0; color: #8B5CF6; font-weight: 600;">${item.university}</p>
                </div>
                <button onclick="removeFromWishlist(${index})" style="background: #EF4444; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });

    wishlistHTML += '<button onclick="closeWishlist()" style="background: #8B5CF6; color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; width: 100%; margin-top: 20px; font-weight: 600;">Close</button>';
    wishlistHTML += '</div>';

    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.id = 'wishlist-modal';
    overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center;';
    overlay.innerHTML = wishlistHTML;

    document.body.appendChild(overlay);
}

function closeWishlist() {
    const modal = document.getElementById('wishlist-modal');
    if (modal) {
        modal.remove();
    }
}

function removeFromWishlist(index) {
    let wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');
    wishlist.splice(index, 1);
    localStorage.setItem('idp-wishlist', JSON.stringify(wishlist));

    closeWishlist();
    updateWishlistCount();

    // Update heart icons on current page
    const wishlistBtns = document.querySelectorAll('.wishlist-btn');
    wishlistBtns.forEach(btn => {
        const courseCard = btn.closest('.course-card');
        if (courseCard) {
            const courseTitle = courseCard.querySelector('h3').textContent;
            const university = courseCard.querySelector('.university').textContent;
            const courseId = generateCourseId(courseTitle, university);

            const isInWishlist = wishlist.some(item => item.id === courseId);
            const heartIcon = btn.querySelector('i');

            if (isInWishlist) {
                heartIcon.classList.remove('far');
                heartIcon.classList.add('fas');
                btn.classList.add('active');
            } else {
                heartIcon.classList.remove('fas');
                heartIcon.classList.add('far');
                btn.classList.remove('active');
            }
        }
    });
}

function generateCourseId(title, university) {
    return btoa(title + university).replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);
}

// Login functionality
// Utility function to get the correct base path
function getBasePath() {
    const path = window.location.pathname;
    // If we're in the pages directory, go back one level
    if (path.includes('/pages/')) {
        return '../';
    }
    // If we're in the root, no prefix needed
    return '';
}

function openLogin() {
    window.location.href = getBasePath() + 'pages/login.html';
}

function openSignup() {
    window.location.href = getBasePath() + 'pages/signup.html';
}

function openChat() {
    // Create chat modal
    const chatModal = document.createElement('div');
    chatModal.id = 'chat-modal';
    chatModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    chatModal.innerHTML = `
        <div style="max-width: 400px; background: white; border-radius: 20px; padding: 30px; text-align: center;">
            <i class="fas fa-comments" style="font-size: 60px; color: #8B5CF6; margin-bottom: 20px;"></i>
            <h3 style="margin-bottom: 15px; color: #1a1a1a;">Live Chat Support</h3>
            <p style="color: #6B7280; margin-bottom: 25px;">Our expert counselors are here to help you with your study abroad journey!</p>
            <div style="display: flex; gap: 10px; justify-content: center;">
                <button onclick="document.getElementById('chat-modal').remove()" style="background: #E5E7EB; color: #374151; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600;">
                    Close
                </button>
                <button onclick="startChat()" style="background: #8B5CF6; color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600;">
                    Start Chat
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(chatModal);
}

function startChat() {
    showProfessionalNotification('Live chat would be integrated here with a real chat system like Intercom, Zendesk, or Tawk.to', 'info');
    document.getElementById('chat-modal').remove();
}

// Search functionality
function performSearch(query) {
    if (!query.trim()) {
        showProfessionalNotification('Please enter a search term', 'warning');
        return;
    }

    // Redirect to find courses page with search query
    window.location.href = getBasePath() + `pages/find-courses.html?q=${encodeURIComponent(query)}`;
}

// Form validation
// Skip notifications for auth forms - they handle their own feedback
function validateForm(form) {
    // Check if this is an auth form - skip notifications for these
    const authFormIds = ['loginForm', 'signupForm', 'registerForm', 'login-form', 'signup-form'];
    const isAuthForm = authFormIds.includes(form.id) ||
        form.classList.contains('login-form') ||
        form.classList.contains('signup-form');

    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#EF4444';
            isValid = false;
        } else {
            field.style.borderColor = '#e5e7eb';
        }
    });

    // Email validation
    const emailFields = form.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (field.value && !emailRegex.test(field.value)) {
            field.style.borderColor = '#EF4444';
            isValid = false;
        }
    });

    // Only show notifications for non-auth forms
    // Auth forms have their own feedback mechanisms
    if (!isAuthForm) {
        if (isValid) {
            showNotification('Form submitted successfully!', 'success');
        } else {
            showNotification('Please check required fields', 'error');
        }
    }

    return isValid;
}

// Update active navigation based on current page
function updateActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.classList.remove('active');
        const linkHref = link.getAttribute('href');

        if (linkHref === currentPage ||
            (currentPage === '' && linkHref === 'index.html') ||
            (currentPage === 'index.html' && linkHref === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// FAQ Toggle functionality
function toggleFAQ(element) {
    const faqItem = element.parentElement;
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    // Close all other FAQs
    const allFAQs = document.querySelectorAll('.faq-item');
    allFAQs.forEach(item => {
        if (item !== faqItem) {
            item.classList.remove('active');
            const otherAnswer = item.querySelector('.faq-answer');
            const otherIcon = item.querySelector('.faq-question i');
            if (otherAnswer) otherAnswer.style.display = 'none';
            if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
        }
    });

    // Toggle current FAQ
    faqItem.classList.toggle('active');

    if (faqItem.classList.contains('active')) {
        answer.style.display = 'block';
        icon.style.transform = 'rotate(180deg)';
    } else {
        answer.style.display = 'none';
        icon.style.transform = 'rotate(0deg)';
    }
}

// Password toggle functionality
function togglePassword(inputId) {
    const passwordInput = document.getElementById(inputId);
    const toggleBtn = passwordInput.nextElementSibling;
    const icon = toggleBtn.querySelector('i');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Initialize wishlist icons on page load
function initializeWishlistIcons() {
    const wishlist = JSON.parse(localStorage.getItem('idp-wishlist') || '[]');
    const wishlistBtns = document.querySelectorAll('.wishlist-btn');

    wishlistBtns.forEach(btn => {
        const courseCard = btn.closest('.course-card');
        if (courseCard) {
            const courseTitle = courseCard.querySelector('h3').textContent;
            const university = courseCard.querySelector('.university').textContent;
            const courseId = generateCourseId(courseTitle, university);

            const isInWishlist = wishlist.some(item => item.id === courseId);
            const heartIcon = btn.querySelector('i');

            if (isInWishlist) {
                heartIcon.classList.remove('far');
                heartIcon.classList.add('fas');
                btn.classList.add('active');
            }
        }
    });
}

// Initialize animations
function initializeAnimations() {
    // Fade in animation for cards
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    const animatedElements = document.querySelectorAll('.course-card, .destination-card, .story-card, .feature-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Notification system
function showNotification(message, type = 'info') {
    const colors = {
        success: '#10B981',
        error: '#EF4444',
        info: '#8B5CF6',
        warning: '#F59E0B'
    };

    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        z-index: 10001;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        font-weight: 500;
        max-width: 300px;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize after DOM loads
document.addEventListener('DOMContentLoaded', function () {
    setTimeout(initializeWishlistIcons, 100);
});

// Mobile menu toggle
function toggleMobileMenu() {
    const mobileMenu = document.querySelector('.mobile-menu');
    if (mobileMenu) {
        mobileMenu.classList.toggle('active');
    }
}

// Social login handlers
function loginWithGoogle() {
    showNotification('Google login would be integrated here', 'info');
}

function loginWithFacebook() {
    showNotification('Facebook login would be integrated here', 'info');
}

function loginWithLinkedIn() {
    showNotification('LinkedIn login would be integrated here', 'info');
}

// ===============================
// NEW STUDENT ESSENTIALS FEATURES
// ===============================

// Smart Study Planner
function openStudyPlanner() {
    // Check if Smart Study Planner is already loaded
    if (typeof smartStudyPlanner !== 'undefined') {
        // Show the interface
        const plannerContainer = document.querySelector('.study-planner-container');
        if (plannerContainer) {
            plannerContainer.style.display = 'block';
            plannerContainer.scrollIntoView({ behavior: 'smooth' });
            showNotification('Smart Study Planner opened!', 'success');
            return;
        }
    }

    // Load and initialize Smart Study Planner
    if (!document.querySelector('script[src*="ai-smart-search.js"]')) {
        const script = document.createElement('script');
        script.src = 'js/ai-smart-search.js';
        script.onload = function () {
            showNotification('Smart Study Planner loaded! Scroll down to use it.', 'success');
        };
        document.head.appendChild(script);
    } else {
        showNotification('Smart Study Planner is already available below!', 'info');
    }
}

// Scholarship Tracker
function openScholarshipTracker() {
    // Check if Scholarship Tracker is already loaded
    if (typeof scholarshipTracker !== 'undefined') {
        const trackerContainer = document.querySelector('.scholarship-tracker-container');
        if (trackerContainer) {
            trackerContainer.style.display = 'block';
            trackerContainer.scrollIntoView({ behavior: 'smooth' });
            showNotification('Scholarship Tracker opened!', 'success');
            return;
        }
    }

    // Load and initialize Scholarship Tracker
    if (!document.querySelector('script[src*="global-dashboard.js"]')) {
        const script = document.createElement('script');
        script.src = 'js/global-dashboard.js';
        script.onload = function () {
            showNotification('Scholarship Tracker loaded! Scroll down to use it.', 'success');
        };
        document.head.appendChild(script);
    } else {
        showNotification('Scholarship Tracker is already available below!', 'info');
    }
}

// Application Tracker
function openApplicationTracker() {
    if (typeof scholarshipTracker !== 'undefined' && scholarshipTracker.applications) {
        const appSection = document.querySelector('.application-tracker');
        if (appSection) {
            appSection.scrollIntoView({ behavior: 'smooth' });
            showNotification('Application Tracker opened!', 'success');
            return;
        }
    }

    openScholarshipTracker(); // Scholarship tracker includes application tracking
    setTimeout(() => {
        showNotification('Application tracking is part of the Scholarship Tracker below!', 'info');
    }, 1500);
}

// University Matcher
function openUniversityMatcher() {
    // Check if University Matcher is already loaded
    if (typeof universityMatcher !== 'undefined') {
        const matcherContainer = document.querySelector('.university-matcher-container');
        if (matcherContainer) {
            matcherContainer.style.display = 'block';
            matcherContainer.scrollIntoView({ behavior: 'smooth' });
            showNotification('University Matcher opened!', 'success');
            return;
        }
    }

    // Load and initialize University Matcher
    window.location.href = getBasePath() + 'pages/university-matcher.html';
}

// Profile Setup
function openProfileSetup() {
    // Check authentication first
    const userData = localStorage.getItem('user');
    if (!userData) {
        showNotification('Please login to setup your profile', 'warning');
        setTimeout(() => {
            window.location.href = window.location.pathname.includes('/pages/') ? 'login.html?redirect=' + window.location.pathname.split('/').pop() : 'pages/login.html';
        }, 1500);
        return;
    }

    // Create a simple profile setup modal
    const modal = document.createElement('div');
    modal.className = 'profile-setup-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;

    modal.innerHTML = `
        <div style="
            background: white;
            padding: 40px;
            border-radius: 20px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        ">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: #6366f1; margin-bottom: 10px;"><i class="fas fa-clipboard"></i> Student Profile Setup</h2>
                <p style="color: #6b7280;">Tell us about yourself to get personalized recommendations</p>
            </div>
            
            <form id="profileForm" style="display: grid; gap: 20px;">
                <div>
                    <label style="display: block; font-weight: 600; margin-bottom: 8px; color: #374151;">
                        <i class="fas fa-graduation-cap"></i> Field of Study
                    </label>
                    <select style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 16px;">
                        <option value="">Select your field</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Business">Business</option>
                        <option value="Medicine">Medicine</option>
                        <option value="Arts">Arts & Humanities</option>
                        <option value="Sciences">Natural Sciences</option>
                    </select>
                </div>
                
                <div>
                    <label style="display: block; font-weight: 600; margin-bottom: 8px; color: #374151;">
                        <i class="fas fa-book"></i> Study Level
                    </label>
                    <select style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 16px;">
                        <option value="">Select level</option>
                        <option value="Bachelor's">Bachelor's Degree</option>
                        <option value="Master's">Master's Degree</option>
                        <option value="PhD">PhD/Doctorate</option>
                    </select>
                </div>
                
                <div>
                    <label style="display: block; font-weight: 600; margin-bottom: 8px; color: #374151;">
                        <i class="fas fa-money-bill-wave"></i> Budget Range (Annual)
                    </label>
                    <select style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 16px;">
                        <option value="">Select budget</option>
                        <option value="low">Under $30,000</option>
                        <option value="medium">$30,000 - $60,000</option>
                        <option value="high">Above $60,000</option>
                    </select>
                </div>
                
                <div>
                    <label style="display: block; font-weight: 600; margin-bottom: 8px; color: #374151;">
                         Preferred Countries (hold Ctrl to select multiple)
                    </label>
                    <select multiple style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 16px; min-height: 100px;">
                        <option value="USA"> United States</option>
                        <option value="UK"> United Kingdom</option>
                        <option value="Canada"> Canada</option>
                        <option value="Australia"> Australia</option>
                        <option value="Germany"> Germany</option>
                    </select>
                </div>
                
                <div style="display: flex; gap: 15px; margin-top: 20px;">
                    <button type="submit" style="
                        flex: 1;
                        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
                        color: white;
                        border: none;
                        padding: 15px;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 16px;
                        cursor: pointer;
                    ">
                         Save Profile
                    </button>
                    <button type="button" onclick="closeProfileSetup()" style="
                        flex: 1;
                        background: #f3f4f6;
                        color: #374151;
                        border: none;
                        padding: 15px;
                        border-radius: 12px;
                        font-weight: 600;
                        font-size: 16px;
                        cursor: pointer;
                    ">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Handle form submission
    modal.querySelector('#profileForm').addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(this);
        const profile = {
            academicInfo: {
                field: this.querySelector('select').value,
                level: this.querySelectorAll('select')[1].value
            },
            preferences: {
                budget: this.querySelectorAll('select')[2].value,
                countries: Array.from(this.querySelectorAll('select')[3].selectedOptions).map(o => o.value)
            }
        };

        localStorage.setItem('studentProfile', JSON.stringify(profile));
        showNotification('Profile saved successfully! Your recommendations will be updated.', 'success');
        closeProfileSetup();
    });

    // Close on background click
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            closeProfileSetup();
        }
    });
}

function closeProfileSetup() {
    const modal = document.querySelector('.profile-setup-modal');
    if (modal) {
        modal.remove();
    }
}

// Progress Tracker
function openProgressTracker() {
    const profile = JSON.parse(localStorage.getItem('studentProfile') || '{}');
    const applications = JSON.parse(localStorage.getItem('applications') || '[]');

    const modal = document.createElement('div');
    modal.className = 'progress-tracker-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        backdrop-filter: blur(5px);
    `;

    const profileComplete = Object.keys(profile).length > 0 ? 100 : 0;
    const applicationsCount = applications.length;
    const overallProgress = (profileComplete + (applicationsCount * 20)) / 2;

    modal.innerHTML = `
        <div style="
            background: white;
            padding: 40px;
            border-radius: 20px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        ">
            <div style="text-align: center; margin-bottom: 30px;">
                <h2 style="color: #6366f1; margin-bottom: 10px;"><i class="fas fa-chart-line"></i> Your Progress</h2>
                <p style="color: #6b7280;">Track your study abroad journey</p>
            </div>
            
            <div style="margin-bottom: 30px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span style="font-weight: 600;">Overall Progress</span>
                    <span style="font-weight: 600; color: #6366f1;">${Math.round(overallProgress)}%</span>
                </div>
                <div style="width: 100%; height: 12px; background: #e5e7eb; border-radius: 6px; overflow: hidden;">
                    <div style="width: ${overallProgress}%; height: 100%; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); transition: width 1s ease;"></div>
                </div>
            </div>
            
            <div style="display: grid; gap: 20px; margin-bottom: 30px;">
                <div style="display: flex; align-items: center; gap: 15px; padding: 15px; background: #F9F9F9; border-radius: 12px;">
                    <div style="width: 40px; height: 40px; background: ${profileComplete ? '#10b981' : '#e5e7eb'}; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                        ${profileComplete ? '<i class="fas fa-star"></i><i class="fas fa-check"></i>' : '<i class="fas fa-clipboard"></i>'}
                    </div>
                    <div>
                        <div style="font-weight: 600;">Profile Setup</div>
                        <div style="color: #6b7280; font-size: 14px;">${profileComplete ? 'Completed' : 'Not started'}</div>
                    </div>
                </div>
                
                <div style="display: flex; align-items: center; gap: 15px; padding: 15px; background: #F9F9F9; border-radius: 12px;">
                    <div style="width: 40px; height: 40px; background: ${applicationsCount > 0 ? '#10b981' : '#e5e7eb'}; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                        ${applicationsCount > 0 ? applicationsCount : ''}
                    </div>
                    <div>
                        <div style="font-weight: 600;">Applications Started</div>
                        <div style="color: #6b7280; font-size: 14px;">${applicationsCount} applications</div>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center;">
                <button onclick="closeProgressTracker()" style="
                    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
                    color: white;
                    border: none;
                    padding: 15px 30px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                ">
                    <i class="fas fa-star"></i> Continue Journey
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close on background click
    modal.addEventListener('click', function (e) {
        if (e.target === modal) {
            closeProgressTracker();
        }
    });
}

function closeProgressTracker() {
    const modal = document.querySelector('.progress-tracker-modal');
    if (modal) {
        modal.remove();
    }
}

