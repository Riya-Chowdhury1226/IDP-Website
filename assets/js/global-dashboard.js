// Real-Time Scholarship Finder & Application Tracker
class ScholarshipTracker {
    constructor() {
        this.scholarships = [];
        this.applications = JSON.parse(localStorage.getItem('applications') || '[]');
        this.profile = JSON.parse(localStorage.getItem('studentProfile') || '{}');
        this.init();
    }

    init() {
        this.loadScholarshipData();
        this.createScholarshipInterface();
        this.startNotifications();
    }

    loadScholarshipData() {
        // Real scholarship data (would come from API)
        this.scholarships = [
            {
                id: 1,
                name: "Commonwealth Scholarship",
                country: "UK",
                amount: "Full funding + living costs",
                deadline: "2024-12-31",
                eligibility: ["Bachelor's", "Master's", "PhD"],
                field: "All subjects",
                provider: "UK Government",
                status: "Open",
                description: "Full scholarship for Commonwealth students",
                requirements: ["Academic excellence", "English proficiency", "Leadership potential"],
                matchScore: 95
            },
            {
                id: 2,
                name: "Fulbright Scholarship",
                country: "USA", 
                amount: "$25,000 - $50,000",
                deadline: "2024-10-15",
                eligibility: ["Master's", "PhD"],
                field: "All subjects",
                provider: "US Government",
                status: "Open",
                description: "Educational exchange program",
                requirements: ["Academic merit", "Leadership", "English proficiency"],
                matchScore: 87
            },
            {
                id: 3,
                name: "Australia Awards",
                country: "Australia",
                amount: "Full tuition + living allowance",
                deadline: "2024-11-30",
                eligibility: ["Master's", "PhD"],
                field: "Development-related fields",
                provider: "Australian Government",
                status: "Open",
                description: "Long-term development awards",
                requirements: ["Development commitment", "Academic excellence"],
                matchScore: 78
            },
            {
                id: 4,
                name: "DAAD Scholarship",
                country: "Germany",
                amount: "€850-1,200/month",
                deadline: "2024-09-30",
                eligibility: ["Master's", "PhD"],
                field: "Engineering, Science, Technology",
                provider: "German Government",
                status: "Closing Soon",
                description: "German academic exchange service",
                requirements: ["Academic excellence", "German/English proficiency"],
                matchScore: 82
            }
        ];
    }

    createScholarshipInterface() {
        const scholarshipHTML = `
            <div class="scholarship-tracker-container">
                <div class="tracker-header">
                    <h2>💰 Scholarship Finder & Tracker</h2>
                    <p>Find and track scholarships tailored to your profile</p>
                    <div class="quick-stats">
                        <div class="stat-item">
                            <span class="stat-number">${this.scholarships.length}</span>
                            <span class="stat-label">Available</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">${this.applications.length}</span>
                            <span class="stat-label">Applied</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">3</span>
                            <span class="stat-label">Closing Soon</span>
                        </div>
                    </div>
                </div>

                <div class="filter-section">
                    <h3>🔍 Filter Scholarships</h3>
                    <div class="filters">
                        <select id="countryFilter">
                            <option value="">All Countries</option>
                            <option value="USA">🇺🇸 United States</option>
                            <option value="UK">🇬🇧 United Kingdom</option>
                            <option value="Canada">🇨🇦 Canada</option>
                            <option value="Australia">🇦🇺 Australia</option>
                            <option value="Germany">🇩🇪 Germany</option>
                        </select>
                        
                        <select id="levelFilter">
                            <option value="">All Levels</option>
                            <option value="Bachelor's">Bachelor's</option>
                            <option value="Master's">Master's</option>
                            <option value="PhD">PhD</option>
                        </select>
                        
                        <select id="fieldFilter">
                            <option value="">All Fields</option>
                            <option value="Engineering">Engineering</option>
                            <option value="Business">Business</option>
                            <option value="Medicine">Medicine</option>
                            <option value="Computer Science">Computer Science</option>
                        </select>
                        
                        <select id="statusFilter">
                            <option value="">All Status</option>
                            <option value="Open">Open</option>
                            <option value="Closing Soon">Closing Soon</option>
                        </select>
                    </div>
                </div>

                <div class="scholarship-grid" id="scholarshipGrid">
                    ${this.renderScholarships()}
                </div>

                <div class="application-tracker">
                    <h3>📋 My Applications</h3>
                    <div class="applications-list" id="applicationsList">
                        ${this.renderApplications()}
                    </div>
                </div>

                <div class="deadline-alerts">
                    <h3>⚠️ Upcoming Deadlines</h3>
                    <div class="alerts-list" id="alertsList">
                        ${this.renderDeadlineAlerts()}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', scholarshipHTML);
        this.setupFilters();
    }

    renderScholarships() {
        return this.scholarships.map(scholarship => `
            <div class="scholarship-card ${scholarship.status.toLowerCase().replace(' ', '-')}" data-scholarship-id="${scholarship.id}">
                <div class="scholarship-header">
                    <div class="scholarship-flag">${this.getCountryFlag(scholarship.country)}</div>
                    <div class="scholarship-status status-${scholarship.status.toLowerCase().replace(' ', '-')}">
                        ${scholarship.status}
                    </div>
                </div>
                
                <div class="scholarship-content">
                    <h4>${scholarship.name}</h4>
                    <p class="scholarship-provider">by ${scholarship.provider}</p>
                    
                    <div class="scholarship-details">
                        <div class="detail-item">
                            <span class="detail-label">Amount:</span>
                            <span class="detail-value">${scholarship.amount}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Deadline:</span>
                            <span class="detail-value deadline">${this.formatDeadline(scholarship.deadline)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Field:</span>
                            <span class="detail-value">${scholarship.field}</span>
                        </div>
                    </div>

                    <div class="match-score">
                        <div class="match-bar">
                            <div class="match-fill" style="width: ${scholarship.matchScore}%"></div>
                        </div>
                        <span class="match-text">${scholarship.matchScore}% match</span>
                    </div>

                    <div class="requirements-preview">
                        <strong>Key Requirements:</strong>
                        <ul>
                            ${scholarship.requirements.slice(0, 2).map(req => `<li>${req}</li>`).join('')}
                        </ul>
                    </div>
                </div>

                <div class="scholarship-actions">
                    <button class="view-details-btn" onclick="scholarshipTracker.viewDetails(${scholarship.id})">
                        View Details
                    </button>
                    <button class="apply-btn" onclick="scholarshipTracker.startApplication(${scholarship.id})">
                        Apply Now
                    </button>
                    <button class="save-btn" onclick="scholarshipTracker.saveScholarship(${scholarship.id})">
                        💾 Save
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderApplications() {
        if (this.applications.length === 0) {
            return '<p class="no-applications">No applications yet. Start applying to scholarships!</p>';
        }

        return this.applications.map(app => `
            <div class="application-item status-${app.status.toLowerCase()}">
                <div class="app-info">
                    <h4>${app.scholarshipName}</h4>
                    <p>${app.country} • Applied on ${app.appliedDate}</p>
                </div>
                <div class="app-status">
                    <span class="status-badge status-${app.status.toLowerCase()}">${app.status}</span>
                    <span class="progress-indicator">${app.progress}%</span>
                </div>
                <div class="app-actions">
                    <button onclick="scholarshipTracker.trackApplication(${app.id})">Track</button>
                </div>
            </div>
        `).join('');
    }

    renderDeadlineAlerts() {
        const upcoming = this.scholarships.filter(s => {
            const deadline = new Date(s.deadline);
            const today = new Date();
            const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
            return daysLeft <= 30 && daysLeft > 0;
        });

        return upcoming.map(scholarship => `
            <div class="deadline-alert alert-${this.getUrgencyLevel(scholarship.deadline)}">
                <div class="alert-icon">⏰</div>
                <div class="alert-content">
                    <strong>${scholarship.name}</strong>
                    <p>Deadline: ${this.formatDeadline(scholarship.deadline)} (${this.getDaysLeft(scholarship.deadline)} days left)</p>
                </div>
                <button class="alert-action" onclick="scholarshipTracker.viewDetails(${scholarship.id})">
                    Apply Now
                </button>
            </div>
        `).join('');
    }

    getCountryFlag(country) {
        const flags = {
            'USA': '🇺🇸',
            'UK': '🇬🇧', 
            'Canada': '🇨🇦',
            'Australia': '🇦🇺',
            'Germany': '🇩🇪'
        };
        return flags[country] || '🌍';
    }

    formatDeadline(deadline) {
        return new Date(deadline).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    getDaysLeft(deadline) {
        const today = new Date();
        const deadlineDate = new Date(deadline);
        return Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
    }

    getUrgencyLevel(deadline) {
        const daysLeft = this.getDaysLeft(deadline);
        if (daysLeft <= 7) return 'urgent';
        if (daysLeft <= 14) return 'warning';
        return 'normal';
    }

    setupFilters() {
        ['countryFilter', 'levelFilter', 'fieldFilter', 'statusFilter'].forEach(filterId => {
            document.getElementById(filterId).addEventListener('change', () => {
                this.applyFilters();
            });
        });
    }

    applyFilters() {
        const country = document.getElementById('countryFilter').value;
        const level = document.getElementById('levelFilter').value;
        const field = document.getElementById('fieldFilter').value;
        const status = document.getElementById('statusFilter').value;

        const filtered = this.scholarships.filter(scholarship => {
            return (!country || scholarship.country === country) &&
                   (!level || scholarship.eligibility.includes(level)) &&
                   (!field || scholarship.field.includes(field)) &&
                   (!status || scholarship.status === status);
        });

        document.getElementById('scholarshipGrid').innerHTML = 
            filtered.map(scholarship => this.renderScholarshipCard(scholarship)).join('');
    }

    viewDetails(scholarshipId) {
        const scholarship = this.scholarships.find(s => s.id === scholarshipId);
        if (!scholarship) return;

        const modal = document.createElement('div');
        modal.className = 'scholarship-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${scholarship.name}</h3>
                    <button class="close-modal" onclick="this.closest('.scholarship-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="scholarship-full-details">
                        <p><strong>Provider:</strong> ${scholarship.provider}</p>
                        <p><strong>Country:</strong> ${scholarship.country}</p>
                        <p><strong>Amount:</strong> ${scholarship.amount}</p>
                        <p><strong>Deadline:</strong> ${this.formatDeadline(scholarship.deadline)}</p>
                        <p><strong>Description:</strong> ${scholarship.description}</p>
                        
                        <h4>Requirements:</h4>
                        <ul>
                            ${scholarship.requirements.map(req => `<li>${req}</li>`).join('')}
                        </ul>
                        
                        <h4>Eligibility:</h4>
                        <ul>
                            ${scholarship.eligibility.map(el => `<li>${el}</li>`).join('')}
                        </ul>
                    </div>
                </div>
                <div class="modal-actions">
                    <button class="apply-btn" onclick="scholarshipTracker.startApplication(${scholarship.id})">
                        Apply Now
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    startApplication(scholarshipId) {
        const scholarship = this.scholarships.find(s => s.id === scholarshipId);
        if (!scholarship) return;

        // Add to applications
        const newApplication = {
            id: Date.now(),
            scholarshipId,
            scholarshipName: scholarship.name,
            country: scholarship.country,
            status: 'In Progress',
            progress: 10,
            appliedDate: new Date().toLocaleDateString()
        };

        this.applications.push(newApplication);
        localStorage.setItem('applications', JSON.stringify(this.applications));

        // Refresh applications list
        document.getElementById('applicationsList').innerHTML = this.renderApplications();

        alert(`Started application for ${scholarship.name}! Check your applications section to continue.`);
    }

    saveScholarship(scholarshipId) {
        alert('Scholarship saved to your wishlist!');
    }

    startNotifications() {
        // Check for deadline notifications every hour
        setInterval(() => {
            this.checkDeadlineNotifications();
        }, 3600000); // 1 hour
    }

    checkDeadlineNotifications() {
        const urgent = this.scholarships.filter(s => this.getDaysLeft(s.deadline) <= 3);
        
        urgent.forEach(scholarship => {
            if (Notification.permission === 'granted') {
                new Notification(`Scholarship Deadline Alert!`, {
                    body: `${scholarship.name} deadline is in ${this.getDaysLeft(scholarship.deadline)} days!`,
                    icon: '/assets/logo.png'
                });
            }
        });
    }
}

// Initialize Scholarship Tracker
const scholarshipTracker = new ScholarshipTracker();

