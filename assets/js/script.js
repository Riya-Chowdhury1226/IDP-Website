// Global variables
let courseSuggestions = [
    { name: "Computer Science", universities: ["MIT", "Stanford", "Carnegie Mellon"], category: "stem" },
    { name: "Data Science", universities: ["Berkeley", "NYU", "Columbia"], category: "stem" },
    { name: "Artificial Intelligence", universities: ["Stanford", "MIT", "CMU"], category: "stem" },
    { name: "Software Engineering", universities: ["UC Berkeley", "University of Washington", "Georgia Tech"], category: "stem" },
    { name: "MBA", universities: ["Harvard", "Wharton", "Kellogg"], category: "business" },
    { name: "Finance", universities: ["NYU Stern", "University of Chicago", "Columbia"], category: "business" },
    { name: "Marketing", universities: ["Northwestern", "University of Pennsylvania", "Duke"], category: "business" },
    { name: "Medicine", universities: ["Johns Hopkins", "UCSF", "Mayo Clinic"], category: "health" },
    { name: "Nursing", universities: ["Johns Hopkins", "University of Washington", "Duke"], category: "health" },
    { name: "Psychology", universities: ["Harvard", "Stanford", "Yale"], category: "arts" },
    { name: "Fine Arts", universities: ["Yale", "RISD", "Art Institute of Chicago"], category: "arts" }
];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeHeroAnimations();
    initializeCourseSearch();
    initializeCounters();
    initializeTimeline();
    initializeCourseFilters();
    initializeCostCalculator();
    initializeDestinationCards();
    initializeSmoothScrolling();
    initializeFormValidation();
});

// Navigation functionality
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on nav links
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
}

// Hero section animations
function initializeHeroAnimations() {
    const ctaButton = document.getElementById('heroCtaBtn');
    
    if (ctaButton) {
        ctaButton.addEventListener('click', () => {
            // Add ripple effect
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ctaButton.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
            
            // Scroll to search section
            document.querySelector('.search-section').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
    
    // Animate hero text on load
    const heroText = document.querySelector('.hero-text');
    if (heroText) {
        heroText.style.opacity = '0';
        heroText.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            heroText.style.transition = 'all 1s ease';
            heroText.style.opacity = '1';
            heroText.style.transform = 'translateY(0)';
        }, 500);
    }
}

// Course search with AI suggestions
function initializeCourseSearch() {
    const courseSearch = document.getElementById('courseSearch');
    const suggestionsDropdown = document.getElementById('courseSuggestions');
    
    if (courseSearch && suggestionsDropdown) {
        courseSearch.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            
            if (query.length > 0) {
                const filteredSuggestions = courseSuggestions.filter(course =>
                    course.name.toLowerCase().includes(query)
                );
                
                displaySuggestions(filteredSuggestions, suggestionsDropdown, courseSearch);
            } else {
                suggestionsDropdown.style.display = 'none';
            }
        });
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!courseSearch.contains(e.target) && !suggestionsDropdown.contains(e.target)) {
                suggestionsDropdown.style.display = 'none';
            }
        });
    }
    
    // AI Course Recommender Form
    const recommenderForm = document.getElementById('courseRecommender');
    if (recommenderForm) {
        recommenderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleAIRecommendation();
        });
    }
}

function displaySuggestions(suggestions, dropdown, input) {
    dropdown.innerHTML = '';
    
    if (suggestions.length > 0) {
        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.classList.add('suggestion-item');
            item.innerHTML = `
                <strong>${suggestion.name}</strong><br>
                <small>Top Universities: ${suggestion.universities.slice(0, 3).join(', ')}</small>
            `;
            
            item.addEventListener('click', () => {
                input.value = suggestion.name;
                dropdown.style.display = 'none';
            });
            
            dropdown.appendChild(item);
        });
        
        dropdown.style.display = 'block';
    } else {
        dropdown.style.display = 'none';
    }
}

function handleAIRecommendation() {
    const formData = {
        course: document.getElementById('courseSearch').value,
        country: document.getElementById('countrySelect').value,
        budget: document.getElementById('budgetRange').value,
        level: document.getElementById('studyLevel').value
    };
    
    // Simulate AI processing
    showLoadingState();
    
    setTimeout(() => {
        const recommendations = generateRecommendations(formData);
        displayRecommendations(recommendations);
        hideLoadingState();
    }, 2000);
}

function generateRecommendations(formData) {
    // Simulate AI-generated recommendations
    const recommendations = [
        {
            university: "Stanford University",
            course: formData.course || "Computer Science",
            match: "95%",
            tuition: "$55,000/year",
            scholarships: "Merit-based available",
            requirements: "GPA: 3.7+, GRE: 320+, TOEFL: 100+"
        },
        {
            university: "MIT",
            course: formData.course || "Computer Science",
            match: "92%",
            tuition: "$53,000/year",
            scholarships: "Need-based available",
            requirements: "GPA: 3.8+, GRE: 325+, TOEFL: 100+"
        },
        {
            university: "Carnegie Mellon",
            course: formData.course || "Computer Science",
            match: "88%",
            tuition: "$50,000/year",
            scholarships: "Merit & need-based",
            requirements: "GPA: 3.6+, GRE: 315+, TOEFL: 95+"
        }
    ];
    
    return recommendations;
}

function displayRecommendations(recommendations) {
    // Create modal or section to display recommendations
    let modal = document.getElementById('recommendationsModal');
    if (!modal) {
        modal = createRecommendationsModal();
        document.body.appendChild(modal);
    }
    
    const content = modal.querySelector('.modal-content');
    content.innerHTML = `
        <div class="modal-header">
            <h3>AI-Powered Course Recommendations</h3>
            <span class="close-modal">&times;</span>
        </div>
        <div class="recommendations-list">
            ${recommendations.map(rec => `
                <div class="recommendation-card">
                    <div class="rec-header">
                        <h4>${rec.university}</h4>
                        <div class="match-score">${rec.match} Match</div>
                    </div>
                    <div class="rec-details">
                        <p><strong>Course:</strong> ${rec.course}</p>
                        <p><strong>Tuition:</strong> ${rec.tuition}</p>
                        <p><strong>Scholarships:</strong> ${rec.scholarships}</p>
                        <p><strong>Requirements:</strong> ${rec.requirements}</p>
                    </div>
                    <button class="apply-btn">Apply Now</button>
                </div>
            `).join('')}
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Close modal functionality
    modal.querySelector('.close-modal').addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function createRecommendationsModal() {
    const modal = document.createElement('div');
    modal.id = 'recommendationsModal';
    modal.style.cssText = `
        display: none;
        position: fixed;
        z-index: 10000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.5);
        justify-content: center;
        align-items: center;
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background: white;
            border-radius: 20px;
            max-width: 800px;
            max-height: 80vh;
            overflow-y: auto;
            padding: 0;
            position: relative;
        "></div>
    `;
    
    return modal;
}

function showLoadingState() {
    const button = document.querySelector('.search-btn');
    if (button) {
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating Recommendations...';
        button.disabled = true;
    }
}

function hideLoadingState() {
    const button = document.querySelector('.search-btn');
    if (button) {
        button.innerHTML = '<i class="fas fa-magic"></i> Get AI Recommendations';
        button.disabled = false;
    }
}

// Animated counters
function initializeCounters() {
    const counters = document.querySelectorAll('.counter');
    const options = {
        threshold: 0.3
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 2000; // 2 seconds
                const increment = target / (duration / 16); // 60fps
                
                let current = 0;
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.floor(current).toLocaleString();
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target.toLocaleString() + (target === 95 ? '%' : '+');
                    }
                };
                
                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, options);
    
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

// Timeline interactions
function initializeTimeline() {
    const timelineSteps = document.querySelectorAll('.timeline-step');
    
    timelineSteps.forEach(step => {
        step.addEventListener('click', () => {
            // Remove active class from all steps
            timelineSteps.forEach(s => s.classList.remove('active'));
            // Add active class to clicked step
            step.classList.add('active');
        });
    });
    
    // Download roadmap functionality
    const downloadBtn = document.getElementById('downloadRoadmap');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            generatePersonalizedRoadmap();
        });
    }
}

function generatePersonalizedRoadmap() {
    // Create a simple PDF or show a modal with roadmap
    const roadmapData = {
        steps: [
            "Free Counseling Session - Schedule within 1 week",
            "Course & University Selection - Complete in 2 weeks",
            "Document Preparation - 3-4 weeks",
            "Application Submission - 1 week",
            "Visa Application - 4-6 weeks",
            "Pre-departure Preparation - 2 weeks"
        ]
    };
    
    // For demo purposes, we'll create a downloadable text file
    const content = `
PERSONALIZED STUDY ABROAD ROADMAP

Generated on: ${new Date().toLocaleDateString()}

YOUR STUDY ABROAD JOURNEY:

${roadmapData.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}

IMPORTANT NOTES:
- Timeline may vary based on individual circumstances
- Document requirements differ by country and university
- Visa processing times are subject to change

For detailed guidance, contact our counselors at info@idp.com

---
IDP Education - Your Trusted Study Abroad Partner
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Study_Abroad_Roadmap.txt';
    a.click();
    window.URL.revokeObjectURL(url);
    
    // Show success message
    showNotification('Roadmap downloaded successfully!', 'success');
}

// Course filters
function initializeCourseFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const courseCards = document.querySelectorAll('.course-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.getAttribute('data-category');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Filter courses
            courseCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (category === 'all' || cardCategory === category) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

// Cost Calculator
function initializeCostCalculator() {
    const calculateBtn = document.getElementById('calculateCost');
    
    if (calculateBtn) {
        calculateBtn.addEventListener('click', calculateStudyCost);
    }
}

function calculateStudyCost() {
    const country = document.getElementById('calcCountry').value;
    const duration = document.getElementById('calcDuration').value;
    const tuition = document.getElementById('calcTuition').value;
    const living = document.getElementById('calcLiving').value;
    
    if (!country || !duration || !tuition || !living) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Calculate costs based on selections
    const costs = calculateCosts(country, duration, tuition, living);
    displayCostResults(costs);
}

function calculateCosts(country, duration, tuition, living) {
    const tuitionPerYear = parseInt(tuition);
    const durationYears = parseInt(duration);
    
    let livingCostPerMonth = 0;
    switch(living) {
        case 'basic': livingCostPerMonth = 1000; break;
        case 'moderate': livingCostPerMonth = 1500; break;
        case 'comfortable': livingCostPerMonth = 2150; break;
    }
    
    const totalTuition = tuitionPerYear * durationYears;
    const totalLiving = livingCostPerMonth * 12 * durationYears;
    const otherExpenses = (totalTuition + totalLiving) * 0.15; // 15% for other expenses
    
    return {
        tuition: totalTuition,
        living: totalLiving,
        other: otherExpenses,
        total: totalTuition + totalLiving + otherExpenses
    };
}

function displayCostResults(costs) {
    document.getElementById('tuitionCost').textContent = `$${costs.tuition.toLocaleString()}`;
    document.getElementById('livingCost').textContent = `$${costs.living.toLocaleString()}`;
    document.getElementById('otherCost').textContent = `$${costs.other.toLocaleString()}`;
    document.getElementById('totalCost').textContent = `$${costs.total.toLocaleString()}`;
    
    const resultDiv = document.getElementById('costResult');
    resultDiv.classList.add('show');
    
    // Scroll to results
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Destination cards interactions
function initializeDestinationCards() {
    const destinationCards = document.querySelectorAll('.destination-card');
    
    destinationCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Smooth scrolling for navigation links
function initializeSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Form validation
function initializeFormValidation() {
    const consultationForm = document.querySelector('.consultation-form');
    
    if (consultationForm) {
        consultationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = new FormData(consultationForm);
            const data = Object.fromEntries(formData.entries());
            
            // Basic validation
            if (validateConsultationForm(data)) {
                submitConsultationForm(data);
            }
        });
    }
}

function validateConsultationForm(data) {
    const requiredFields = ['name', 'email', 'phone', 'destination'];
    
    for (let field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            showNotification(`Please fill in the ${field} field`, 'error');
            return false;
        }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    return true;
}

function submitConsultationForm(data) {
    // Simulate form submission
    const submitBtn = document.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        showNotification('Consultation request submitted successfully! We will contact you soon.', 'success');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Reset form
        document.querySelector('.consultation-form').reset();
    }, 2000);
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    switch(type) {
        case 'success':
            notification.style.background = 'linear-gradient(135deg, #00b894, #00a085)';
            break;
        case 'error':
            notification.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
            break;
        default:
            notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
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
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .modal-content .modal-header {
        padding: 2rem 2rem 1rem;
        border-bottom: 1px solid #f0f0f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .modal-content .close-modal {
        font-size: 1.5rem;
        cursor: pointer;
        color: #636e72;
        transition: color 0.3s ease;
    }
    
    .modal-content .close-modal:hover {
        color: #2d3436;
    }
    
    .recommendations-list {
        padding: 1rem 2rem 2rem;
        max-height: 60vh;
        overflow-y: auto;
    }
    
    .recommendation-card {
        background: linear-gradient(135deg, #f8f9ff, #ffffff);
        border-radius: 15px;
        padding: 1.5rem;
        margin-bottom: 1rem;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s ease;
    }
    
    .recommendation-card:hover {
        transform: translateY(-3px);
    }
    
    .rec-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
    }
    
    .rec-header h4 {
        color: #2d3436;
        margin: 0;
    }
    
    .match-score {
        background: linear-gradient(135deg, #00b894, #00a085);
        color: white;
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.9rem;
        font-weight: 600;
    }
    
    .rec-details p {
        margin-bottom: 0.5rem;
        color: #636e72;
    }
    
    .rec-details strong {
        color: #2d3436;
    }
    
    .apply-btn {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border: none;
        padding: 0.8rem 1.5rem;
        border-radius: 25px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
        margin-top: 1rem;
    }
    
    .apply-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
    }
`;
document.head.appendChild(style);

// Initialize parallax effect for hero section
function initializeParallax() {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.hero-background');
        
        parallaxElements.forEach(element => {
            const speed = 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Call parallax initialization
initializeParallax();

// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading
initializeLazyLoading();

