// Smart Study Planner - Student-Friendly Feature
class SmartStudyPlanner {
    constructor() {
        this.studentProfile = JSON.parse(localStorage.getItem('studentProfile') || '{}');
        this.studyGoals = JSON.parse(localStorage.getItem('studyGoals') || '[]');
        this.init();
    }

    init() {
        this.createStudyPlannerInterface();
        this.loadStudentData();
    }

    createStudyPlannerInterface() {
        const plannerHTML = `
            <div class="study-planner-container">
                <div class="planner-header">
                    <h2>📚 Smart Study Planner</h2>
                    <p>Personalized study timeline for your dream university</p>
                </div>

                <div class="student-profile-setup" id="profileSetup">
                    <h3>Tell us about yourself</h3>
                    <div class="profile-form">
                        <div class="form-group">
                            <label>Current Education Level</label>
                            <select id="educationLevel">
                                <option value="high-school">High School (SSC/HSC)</option>
                                <option value="bachelors">Bachelor's Degree</option>
                                <option value="masters">Master's Degree</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label>Target Country</label>
                            <select id="targetCountry">
                                <option value="usa">🇺🇸 United States</option>
                                <option value="uk">🇬🇧 United Kingdom</option>
                                <option value="canada">🇨🇦 Canada</option>
                                <option value="australia">🇦🇺 Australia</option>
                                <option value="germany">🇩🇪 Germany</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label>Preferred Study Field</label>
                            <select id="studyField">
                                <option value="engineering">Engineering & Technology</option>
                                <option value="business">Business & Management</option>
                                <option value="medicine">Medicine & Health</option>
                                <option value="computer-science">Computer Science</option>
                                <option value="arts">Arts & Humanities</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label>Target Intake</label>
                            <select id="targetIntake">
                                <option value="fall-2025">Fall 2025 (Sep-Dec)</option>
                                <option value="spring-2026">Spring 2026 (Jan-May)</option>
                                <option value="fall-2026">Fall 2026 (Sep-Dec)</option>
                            </select>
                        </div>

                        <button class="generate-plan-btn" onclick="studyPlanner.generateStudyPlan()">
                            🎯 Generate My Study Plan
                        </button>
                    </div>
                </div>

                <div class="study-timeline" id="studyTimeline" style="display: none;">
                    <div class="timeline-header">
                        <h3>Your Personalized Study Timeline</h3>
                        <div class="progress-overview">
                            <div class="progress-circle">
                                <div class="progress-text">
                                    <span class="progress-percentage">0%</span>
                                    <span class="progress-label">Complete</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="timeline-content" id="timelineContent">
                        <!-- Timeline will be generated here -->
                    </div>
                </div>

                <div class="study-tools">
                    <div class="tools-grid">
                        <div class="tool-card">
                            <div class="tool-icon">📅</div>
                            <h4>Deadline Tracker</h4>
                            <p>Never miss application deadlines</p>
                            <div class="next-deadline">
                                <strong>Next: IELTS Registration</strong>
                                <span>Due in 15 days</span>
                            </div>
                        </div>
                        
                        <div class="tool-card">
                            <div class="tool-icon">💰</div>
                            <h4>Budget Calculator</h4>
                            <p>Plan your education expenses</p>
                            <div class="budget-summary">
                                <strong>Estimated Cost</strong>
                                <span>$45,000 - $65,000</span>
                            </div>
                        </div>

                        <div class="tool-card">
                            <div class="tool-icon">📋</div>
                            <h4>Document Checklist</h4>
                            <p>Track required documents</p>
                            <div class="doc-progress">
                                <strong>Progress: 3/8 docs</strong>
                                <span>37% Complete</span>
                            </div>
                        </div>

                        <div class="tool-card">
                            <div class="tool-icon">🎯</div>
                            <h4>Score Tracker</h4>
                            <p>Monitor test scores & requirements</p>
                            <div class="score-status">
                                <strong>IELTS Target: 7.0</strong>
                                <span>Current: 6.5</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', plannerHTML);
    }

    generateStudyPlan() {
        const educationLevel = document.getElementById('educationLevel').value;
        const targetCountry = document.getElementById('targetCountry').value;
        const studyField = document.getElementById('studyField').value;
        const targetIntake = document.getElementById('targetIntake').value;

        // Save profile
        this.studentProfile = { educationLevel, targetCountry, studyField, targetIntake };
        localStorage.setItem('studentProfile', JSON.stringify(this.studentProfile));

        // Generate timeline
        const timeline = this.createTimeline();
        this.displayTimeline(timeline);

        // Show timeline
        document.getElementById('profileSetup').style.display = 'none';
        document.getElementById('studyTimeline').style.display = 'block';
    }

    createTimeline() {
        const baseTimeline = [
            {
                phase: "Research & Preparation",
                duration: "3-4 months",
                tasks: [
                    { task: "Research universities and programs", status: "pending", priority: "high" },
                    { task: "Understand admission requirements", status: "pending", priority: "high" },
                    { task: "Start English language preparation", status: "pending", priority: "medium" },
                    { task: "Create study abroad budget", status: "pending", priority: "medium" }
                ]
            },
            {
                phase: "Test Preparation",
                duration: "2-3 months", 
                tasks: [
                    { task: "Register for IELTS/TOEFL", status: "pending", priority: "high" },
                    { task: "Take IELTS/TOEFL exam", status: "pending", priority: "high" },
                    { task: "Prepare for GRE/GMAT (if required)", status: "pending", priority: "medium" },
                    { task: "Retake tests if needed", status: "pending", priority: "low" }
                ]
            },
            {
                phase: "Document Preparation",
                duration: "2 months",
                tasks: [
                    { task: "Prepare academic transcripts", status: "pending", priority: "high" },
                    { task: "Get recommendation letters", status: "pending", priority: "high" },
                    { task: "Write personal statement/SOP", status: "pending", priority: "high" },
                    { task: "Prepare financial documents", status: "pending", priority: "medium" }
                ]
            },
            {
                phase: "Application Submission",
                duration: "1-2 months",
                tasks: [
                    { task: "Submit university applications", status: "pending", priority: "high" },
                    { task: "Pay application fees", status: "pending", priority: "high" },
                    { task: "Track application status", status: "pending", priority: "medium" },
                    { task: "Apply for scholarships", status: "pending", priority: "medium" }
                ]
            },
            {
                phase: "Post-Application",
                duration: "2-4 months",
                tasks: [
                    { task: "Wait for admission decisions", status: "pending", priority: "low" },
                    { task: "Accept offer and pay deposit", status: "pending", priority: "high" },
                    { task: "Apply for student visa", status: "pending", priority: "high" },
                    { task: "Arrange accommodation", status: "pending", priority: "medium" }
                ]
            }
        ];

        return baseTimeline;
    }

    displayTimeline(timeline) {
        const container = document.getElementById('timelineContent');
        container.innerHTML = timeline.map((phase, phaseIndex) => `
            <div class="timeline-phase">
                <div class="phase-header">
                    <div class="phase-number">${phaseIndex + 1}</div>
                    <div class="phase-info">
                        <h4>${phase.phase}</h4>
                        <span class="phase-duration">${phase.duration}</span>
                    </div>
                    <div class="phase-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: 0%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="phase-tasks">
                    ${phase.tasks.map((task, taskIndex) => `
                        <div class="task-item ${task.priority}" data-phase="${phaseIndex}" data-task="${taskIndex}">
                            <div class="task-checkbox">
                                <input type="checkbox" id="task-${phaseIndex}-${taskIndex}" 
                                       onchange="studyPlanner.updateTaskStatus(${phaseIndex}, ${taskIndex}, this.checked)">
                                <label for="task-${phaseIndex}-${taskIndex}"></label>
                            </div>
                            <div class="task-content">
                                <span class="task-name">${task.task}</span>
                                <span class="task-priority priority-${task.priority}">${task.priority} priority</span>
                            </div>
                            <div class="task-actions">
                                <button class="help-btn" onclick="studyPlanner.showTaskHelp('${task.task}')">?</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    updateTaskStatus(phaseIndex, taskIndex, completed) {
        // Update local storage and progress
        const taskElement = document.querySelector(`[data-phase="${phaseIndex}"][data-task="${taskIndex}"]`);
        if (completed) {
            taskElement.classList.add('completed');
        } else {
            taskElement.classList.remove('completed');
        }
        
        this.updateProgress();
    }

    updateProgress() {
        const totalTasks = document.querySelectorAll('.task-item').length;
        const completedTasks = document.querySelectorAll('.task-item.completed').length;
        const progressPercentage = Math.round((completedTasks / totalTasks) * 100);
        
        document.querySelector('.progress-percentage').textContent = `${progressPercentage}%`;
        
        // Update progress circle
        const progressCircle = document.querySelector('.progress-circle');
        progressCircle.style.background = `conic-gradient(#10b981 ${progressPercentage * 3.6}deg, #e5e7eb 0deg)`;
    }

    showTaskHelp(taskName) {
        const helpContent = {
            "Research universities and programs": "Use university ranking websites, check program details, compare admission requirements, and read student reviews.",
            "Register for IELTS/TOEFL": "Book your test date 2-3 months in advance. Choose a convenient test center and prepare required documents.",
            "Write personal statement/SOP": "Tell your story, explain your goals, and show why you're a perfect fit for the program."
        };

        alert(helpContent[taskName] || "We'll provide detailed guidance for this task!");
    }

    loadStudentData() {
        if (Object.keys(this.studentProfile).length > 0) {
            // Auto-fill form if profile exists
            Object.keys(this.studentProfile).forEach(key => {
                const element = document.getElementById(key);
                if (element) element.value = this.studentProfile[key];
            });
        }
    }
}

// Initialize Study Planner
const studyPlanner = new SmartStudyPlanner();

