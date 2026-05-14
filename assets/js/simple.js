// StudyVibe - Advanced Features Implementation
class StudyVibeApp {
    constructor() {
        this.wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        this.userProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
        this.init();
    }

    init() {
        this.initBasicFeatures();
        this.initAdvancedFilters();
        this.initAIChatbot();
        this.initProgressTracking();
        this.initWishlist();
        this.initPerformanceOptimizations();
        this.initVideoControls();
        this.init3DGlobe();
        this.initGSAPAnimations();
        this.initParticleEffects();
    }

    // Basic Features (Navigation, Search, Filters)
    initBasicFeatures() {
        // Filter button functionality
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            });
        });

        // Smooth scrolling for navigation links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Enhanced search functionality
        this.initEnhancedSearch();
    }

    // Enhanced Search with Autocomplete
    initEnhancedSearch() {
        const searchInput = document.querySelector('.search-input');
        const searchBtn = document.querySelector('.search-btn');
        
        if (!searchInput) return;

        const courses = [
            { name: 'Computer Science', category: 'STEM', universities: 150 },
            { name: 'Data Science', category: 'STEM', universities: 120 },
            { name: 'MBA', category: 'Business', universities: 200 },
            { name: 'Medicine', category: 'Health', universities: 80 },
            { name: 'Artificial Intelligence', category: 'STEM', universities: 90 },
            { name: 'Psychology', category: 'Social Sciences', universities: 160 }
        ];

        // Create suggestions dropdown
        const dropdown = document.createElement('div');
        dropdown.className = 'search-suggestions';
        dropdown.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 1000;
            max-height: 300px;
            overflow-y: auto;
            display: none;
        `;
        searchInput.parentElement.style.position = 'relative';
        searchInput.parentElement.appendChild(dropdown);

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query.length < 2) {
                dropdown.style.display = 'none';
                return;
            }

            const matches = courses.filter(course => 
                course.name.toLowerCase().includes(query)
            );

            if (matches.length > 0) {
                dropdown.innerHTML = matches.map(course => `
                    <div class="suggestion-item" style="padding: 12px; cursor: pointer; border-bottom: 1px solid #f3f4f6;" data-course="${course.name}">
                        <div style="font-weight: 600;">${course.name}</div>
                        <div style="font-size: 0.875rem; color: #6b7280;">${course.category} <i class="fas fa-star"></i>€¢ ${course.universities} universities</div>
                    </div>
                `).join('');
                dropdown.style.display = 'block';

                // Add click handlers
                dropdown.querySelectorAll('.suggestion-item').forEach(item => {
                    item.addEventListener('click', () => {
                        searchInput.value = item.dataset.course;
                        dropdown.style.display = 'none';
                    });
                });
            }
        });

        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.parentElement.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
    }

    // Advanced Filtering System
    initAdvancedFilters() {
        const filterContainer = document.createElement('div');
        filterContainer.className = 'advanced-filters';
        filterContainer.innerHTML = `
            <div style="margin: 2rem 0;">
                <button id="advancedFilterToggle" style="background: #6366f1; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer;">
                    <i class="fas fa-filter"></i> Advanced Filters
                </button>
                <div id="advancedFilterPanel" style="display: none; margin-top: 1rem; padding: 2rem; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem;">
                        <div>
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">Tuition Range (USD)</label>
                            <input type="range" id="tuitionRange" min="0" max="100000" value="50000" style="width: 100%;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.875rem; color: #6b7280;">
                                <span>$0</span>
                                <span id="tuitionValue">$50,000</span>
                                <span>$100,000</span>
                            </div>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">Program Duration</label>
                            <select id="durationFilter" style="width: 100%; padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px;">
                                <option value="">Any Duration</option>
                                <option value="1">1 Year</option>
                                <option value="2">2 Years</option>
                                <option value="3">3 Years</option>
                                <option value="4">4+ Years</option>
                            </select>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">Country</label>
                            <select id="countryFilter" style="width: 100%; padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px;">
                                <option value="">Any Country</option>
                                <option value="usa">United States</option>
                                <option value="uk">United Kingdom</option>
                                <option value="canada">Canada</option>
                                <option value="australia">Australia</option>
                            </select>
                        </div>
                        <div>
                            <label style="display: flex; align-items: center; gap: 8px; font-weight: 600;">
                                <input type="checkbox" id="scholarshipFilter">
                                Scholarships Available
                            </label>
                        </div>
                    </div>
                    <button id="applyFilters" style="margin-top: 1rem; background: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer;">
                        Apply Filters
                    </button>
                </div>
            </div>
        `;

        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.appendChild(filterContainer);
        }

        // Toggle filter panel
        document.getElementById('advancedFilterToggle').addEventListener('click', () => {
            const panel = document.getElementById('advancedFilterPanel');
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        });

        // Tuition range slider
        const tuitionRange = document.getElementById('tuitionRange');
        const tuitionValue = document.getElementById('tuitionValue');
        tuitionRange.addEventListener('input', (e) => {
            tuitionValue.textContent = '$' + parseInt(e.target.value).toLocaleString();
        });
    }

    // AI Chatbot System
    initAIChatbot() {
        // Create floating chat button
        const chatButton = document.createElement('div');
        chatButton.id = 'chatButton';
        chatButton.innerHTML = '<i class="fas fa-robot"></i>';
        chatButton.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            cursor: pointer;
            box-shadow: 0 8px 25px rgba(99, 102, 241, 0.4);
            z-index: 1000;
            transition: all 0.3s ease;
        `;
        
        chatButton.addEventListener('mouseenter', () => {
            chatButton.style.transform = 'scale(1.1)';
        });
        chatButton.addEventListener('mouseleave', () => {
            chatButton.style.transform = 'scale(1)';
        });

        document.body.appendChild(chatButton);

        let chatOpen = false;
        chatButton.addEventListener('click', () => {
            if (!chatOpen) {
                this.openChatbot();
                chatOpen = true;
            } else {
                this.closeChatbot();
                chatOpen = false;
            }
        });
    }

    openChatbot() {
        const chatContainer = document.createElement('div');
        chatContainer.id = 'chatContainer';
        chatContainer.innerHTML = `
            <div style="position: fixed; bottom: 100px; right: 30px; width: 350px; height: 500px; background: white; border-radius: 16px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15); z-index: 1001; display: flex; flex-direction: column;">
                <div style="padding: 20px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h3 style="margin: 0; font-size: 18px;">AI Study Assistant</h3>
                        <p style="margin: 0; font-size: 14px; opacity: 0.9;">Ask me anything about studying abroad!</p>
                    </div>
                    <button id="closeChatbot" style="background: none; border: none; color: white; font-size: 20px; cursor: pointer;">&times;</button>
                </div>
                <div id="chatMessages" style="flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;">
                    <div class="bot-message" style="background: #f3f4f6; padding: 12px 16px; border-radius: 12px; max-width: 80%;">
                        Hi! I'm your AI study abroad assistant. I can help you with:
                        <ul style="margin: 8px 0 0 16px; padding: 0;">
                            <li>Course recommendations</li>
                            <li>University information</li>
                            <li>Visa requirements</li>
                            <li>Scholarship opportunities</li>
                        </ul>
                        What would you like to know?
                    </div>
                </div>
                <div style="padding: 20px; border-top: 1px solid #e5e7eb; display: flex; gap: 12px;">
                    <input type="text" id="chatInput" placeholder="Type your question..." style="flex: 1; padding: 12px; border: 1px solid #e5e7eb; border-radius: 25px; outline: none;">
                    <button id="sendMessage" style="background: #6366f1; color: white; border: none; border-radius: 50%; width: 45px; height: 45px; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(chatContainer);

        // Chat functionality
        const chatInput = document.getElementById('chatInput');
        const sendButton = document.getElementById('sendMessage');
        const chatMessages = document.getElementById('chatMessages');
        const closeButton = document.getElementById('closeChatbot');

        const sendMessage = () => {
            const message = chatInput.value.trim();
            if (!message) return;

            // Add user message
            const userMsg = document.createElement('div');
            userMsg.style.cssText = 'background: #6366f1; color: white; padding: 12px 16px; border-radius: 12px; max-width: 80%; align-self: flex-end; margin-left: auto;';
            userMsg.textContent = message;
            chatMessages.appendChild(userMsg);

            chatInput.value = '';

            // Simulate AI response
            setTimeout(() => {
                const botResponse = this.generateAIResponse(message);
                const botMsg = document.createElement('div');
                botMsg.style.cssText = 'background: #f3f4f6; padding: 12px 16px; border-radius: 12px; max-width: 80%;';
                botMsg.innerHTML = botResponse;
                chatMessages.appendChild(botMsg);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 1000);

            chatMessages.scrollTop = chatMessages.scrollHeight;
        };

        sendButton.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });

        closeButton.addEventListener('click', () => {
            this.closeChatbot();
        });
    }

    closeChatbot() {
        const chatContainer = document.getElementById('chatContainer');
        if (chatContainer) {
            chatContainer.remove();
        }
    }

    generateAIResponse(message) {
        const responses = {
            usa: " <strong>USA Study Options:</strong><br><i class="fas fa-star"></i>€¢ Top universities: Harvard, MIT, Stanford<br><i class="fas fa-star"></i>€¢ Average tuition: $30,000-60,000/year<br><i class="fas fa-star"></i>€¢ Popular programs: STEM, Business, Medicine<br><i class="fas fa-star"></i>€¢ Work opportunities: OPT program available",
            uk: " <strong>UK Study Options:</strong><br><i class="fas fa-star"></i>€¢ Top universities: Oxford, Cambridge, Imperial<br><i class="fas fa-star"></i>€¢ Average tuition: Â£15,000-40,000/year<br><i class="fas fa-star"></i>€¢ Shorter programs: 3-year bachelors, 1-year masters<br><i class="fas fa-star"></i>€¢ Work opportunities: Graduate route visa",
            canada: " <strong>Canada Study Options:</strong><br><i class="fas fa-star"></i>€¢ Top universities: Toronto, UBC, McGill<br><i class="fas fa-star"></i>€¢ Average tuition: CAD 20,000-35,000/year<br><i class="fas fa-star"></i>€¢ Immigration friendly<br><i class="fas fa-star"></i>€¢ Work opportunities: PGWP available",
            scholarship: "<i class="fas fa-money-bill-wave"></i> <strong>Scholarship Opportunities:</strong><br><i class="fas fa-star"></i>€¢ Merit-based scholarships<br><i class="fas fa-star"></i>€¢ Need-based financial aid<br><i class="fas fa-star"></i>€¢ Country-specific scholarships<br><i class="fas fa-star"></i>€¢ University-specific grants<br>I can help you find specific scholarships!",
            visa: "<i class="fas fa-clipboard"></i> <strong>Visa Requirements:</strong><br><i class="fas fa-star"></i>€¢ Student visa application<br><i class="fas fa-star"></i>€¢ Financial proof required<br><i class="fas fa-star"></i>€¢ English proficiency tests<br><i class="fas fa-star"></i>€¢ Medical examinations<br><i class="fas fa-star"></i>€¢ Interview preparation support available",
            courses: "<i class="fas fa-book"></i> <strong>Popular Courses:</strong><br><i class="fas fa-star"></i>€¢ Computer Science & AI<br><i class="fas fa-star"></i>€¢ Business & Management<br><i class="fas fa-star"></i>€¢ Engineering<br><i class="fas fa-star"></i>€¢ Medicine & Healthcare<br><i class="fas fa-star"></i>€¢ Data Science<br>What field interests you most?"
        };

        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('usa') || lowerMessage.includes('america')) {
            return responses.usa;
        } else if (lowerMessage.includes('uk') || lowerMessage.includes('britain')) {
            return responses.uk;
        } else if (lowerMessage.includes('canada')) {
            return responses.canada;
        } else if (lowerMessage.includes('scholarship') || lowerMessage.includes('funding')) {
            return responses.scholarship;
        } else if (lowerMessage.includes('visa')) {
            return responses.visa;
        } else if (lowerMessage.includes('course') || lowerMessage.includes('program')) {
            return responses.courses;
        } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return "Hello!  I'm here to help you with your study abroad journey. What would you like to know about?";
        } else {
            return "That's a great question!  I'd recommend speaking with one of our expert counselors for detailed information. Would you like me to schedule a free consultation for you?";
        }
    }

    // Progress Tracking System
    initProgressTracking() {
        const milestones = [
            { key: 'homepage_visit', name: 'Visited Homepage', points: 10 },
            { key: 'search_used', name: 'Used Course Search', points: 20 },
            { key: 'filters_applied', name: 'Applied Filters', points: 15 },
            { key: 'chatbot_used', name: 'Talked to AI Assistant', points: 25 },
            { key: 'wishlist_added', name: 'Added to Wishlist', points: 30 }
        ];

        // Track homepage visit
        this.trackProgress('homepage_visit');

        // Track search usage
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.trackProgress('search_used');
            });
        }

        // Create progress indicator
        this.createProgressIndicator();
    }

    trackProgress(milestone) {
        if (!this.userProgress[milestone]) {
            this.userProgress[milestone] = {
                achieved: true,
                timestamp: Date.now()
            };
            localStorage.setItem('userProgress', JSON.stringify(this.userProgress));
            this.showProgressNotification(milestone);
            this.updateProgressIndicator();
        }
    }

    createProgressIndicator() {
        const progressContainer = document.createElement('div');
        progressContainer.id = 'progressIndicator';
        progressContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 16px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            z-index: 999;
            min-width: 200px;
        `;
        progressContainer.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <i class="fas fa-trophy" style="color: #f59e0b;"></i>
                <span style="font-weight: 600;">Study Progress</span>
            </div>
            <div id="progressBar" style="background: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                <div id="progressFill" style="background: linear-gradient(90deg, #6366f1, #8b5cf6); height: 100%; width: 0%; transition: width 0.5s ease;"></div>
            </div>
            <div id="progressText" style="font-size: 12px; color: #6b7280; margin-top: 4px;">0% Complete</div>
        `;

        document.body.appendChild(progressContainer);
        this.updateProgressIndicator();
    }

    updateProgressIndicator() {
        const totalMilestones = 5;
        const completedMilestones = Object.keys(this.userProgress).length;
        const progressPercentage = (completedMilestones / totalMilestones) * 100;

        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (progressFill && progressText) {
            progressFill.style.width = progressPercentage + '%';
            progressText.textContent = Math.round(progressPercentage) + '% Complete';
        }
    }

    showProgressNotification(milestone) {
        const milestoneNames = {
            'homepage_visit': 'Welcome! Your journey begins! <i class="fas fa-graduation-cap"></i>',
            'search_used': 'Great! You\'re exploring courses! ',
            'filters_applied': 'Smart filtering! <i class="fas fa-bullseye"></i>',
            'chatbot_used': 'AI Assistant activated! <i class="fas fa-robot"></i>',
            'wishlist_added': 'Wishlist created! <i class="fas fa-star"></i>­'
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.textContent = milestoneNames[milestone] || 'Milestone achieved!';

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Wishlist Functionality
    initWishlist() {
        // Create wishlist button in navigation
        const wishlistBtn = document.createElement('button');
        wishlistBtn.innerHTML = `<i class="fas fa-heart"></i> Wishlist (<span id="wishlistCount">0</span>)`;
        wishlistBtn.style.cssText = `
            background: none;
            border: 2px solid #6366f1;
            color: #6366f1;
            padding: 8px 16px;
            border-radius: 25px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s ease;
        `;

        const navActions = document.querySelector('.nav-actions');
        if (navActions) {
            navActions.insertBefore(wishlistBtn, navActions.firstChild);
        }

        this.updateWishlistCount();

        wishlistBtn.addEventListener('click', () => {
            this.showWishlist();
        });

        // Add wishlist buttons to course cards
        this.addWishlistButtons();
    }

    addWishlistButtons() {
        const courseCards = document.querySelectorAll('.feature-card');
        courseCards.forEach((card, index) => {
            const wishlistBtn = document.createElement('button');
            wishlistBtn.className = 'wishlist-btn';
            wishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
            wishlistBtn.style.cssText = `
                position: absolute;
                top: 12px;
                right: 12px;
                background: rgba(255, 255, 255, 0.9);
                border: none;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            `;

            card.style.position = 'relative';
            card.appendChild(wishlistBtn);

            const courseTitle = card.querySelector('h3').textContent;
            const isInWishlist = this.wishlist.some(item => item.name === courseTitle);

            if (isInWishlist) {
                wishlistBtn.innerHTML = '<i class="fas fa-heart" style="color: #ef4444;"></i>';
            }

            wishlistBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleWishlist(courseTitle, index, wishlistBtn);
            });
        });
    }

    toggleWishlist(courseName, courseId, button) {
        const existingIndex = this.wishlist.findIndex(item => item.name === courseName);

        if (existingIndex === -1) {
            // Add to wishlist
            this.wishlist.push({
                id: courseId,
                name: courseName,
                timestamp: Date.now()
            });
            button.innerHTML = '<i class="fas fa-heart" style="color: #ef4444;"></i>';
            this.showNotification(`${courseName} added to wishlist! <i class="fas fa-star"></i>¤ï¸`, 'success');
            this.trackProgress('wishlist_added');
        } else {
            // Remove from wishlist
            this.wishlist.splice(existingIndex, 1);
            button.innerHTML = '<i class="far fa-heart"></i>';
            this.showNotification(`${courseName} removed from wishlist`, 'info');
        }

        localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
        this.updateWishlistCount();
    }

    updateWishlistCount() {
        const countElement = document.getElementById('wishlistCount');
        if (countElement) {
            countElement.textContent = this.wishlist.length;
        }
    }

    showWishlist() {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        const wishlistContent = document.createElement('div');
        wishlistContent.style.cssText = `
            background: white;
            border-radius: 16px;
            padding: 24px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        `;

        wishlistContent.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Your Wishlist</h2>
                <button id="closeWishlist" style="background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
            </div>
            <div id="wishlistItems">
                ${this.wishlist.length === 0 ? 
                    '<p style="text-align: center; color: #6b7280;">Your wishlist is empty. Start exploring courses!</p>' :
                    this.wishlist.map(item => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; border-bottom: 1px solid #e5e7eb;">
                            <span>${item.name}</span>
                            <button onclick="app.removeFromWishlist('${item.name}')" style="background: #ef4444; color: white; border: none; border-radius: 4px; padding: 4px 8px; cursor: pointer;">
                                Remove
                            </button>
                        </div>
                    `).join('')
                }
            </div>
        `;

        modal.appendChild(wishlistContent);
        document.body.appendChild(modal);

        document.getElementById('closeWishlist').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    removeFromWishlist(courseName) {
        this.wishlist = this.wishlist.filter(item => item.name !== courseName);
        localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
        this.updateWishlistCount();
        
        // Update wishlist buttons
        const wishlistBtns = document.querySelectorAll('.wishlist-btn');
        wishlistBtns.forEach(btn => {
            const card = btn.parentElement;
            const cardTitle = card.querySelector('h3').textContent;
            if (cardTitle === courseName) {
                btn.innerHTML = '<i class="far fa-heart"></i>';
            }
        });

        // Refresh wishlist modal
        const modal = document.querySelector('[style*="rgba(0, 0, 0, 0.5)"]');
        if (modal) {
            modal.remove();
            this.showWishlist();
        }
    }

    // Performance Optimizations
    initPerformanceOptimizations() {
        // Lazy loading for images
        const images = document.querySelectorAll('img');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));

        // Throttle scroll events
        let ticking = false;
        const updateScrollEffects = () => {
            // Add scroll-based effects here
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollEffects);
                ticking = true;
            }
        });

        // Preload critical resources
        this.preloadCriticalResources();
    }

    preloadCriticalResources() {
        const criticalFonts = [
            'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap'
        ];

        criticalFonts.forEach(font => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'style';
            link.href = font;
            document.head.appendChild(link);
        });
    }

    // Video Controls
    initVideoControls() {
        // Create video placeholder (since we don't have actual videos in the clean design)
        const videoSection = document.createElement('section');
        videoSection.className = 'video-section';
        videoSection.style.cssText = 'padding: 80px 0; background: #F9F9F9;';
        videoSection.innerHTML = `
            <div class="container">
                <h2 style="text-align: center; margin-bottom: 3rem;">Student Success Stories</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem;">
                    ${this.createVideoCards()}
                </div>
            </div>
        `;

        const aboutSection = document.querySelector('.about-section');
        if (aboutSection) {
            aboutSection.insertAdjacentElement('afterend', videoSection);
        }
    }

    createVideoCards() {
        const videos = [
            { title: 'Sarah\'s Journey to MIT', duration: '3:45', thumbnail: 'https://via.placeholder.com/300x200?text=Video+1' },
            { title: 'From India to Oxford', duration: '4:12', thumbnail: 'https://via.placeholder.com/300x200?text=Video+2' },
            { title: 'Tech Career in Silicon Valley', duration: '5:30', thumbnail: 'https://via.placeholder.com/300x200?text=Video+3' }
        ];

        return videos.map((video, index) => `
            <div class="video-card" style="position: relative; border-radius: 12px; overflow: hidden; cursor: pointer; transition: transform 0.3s ease;" onclick="app.playVideo(${index})">
                <img src="${video.thumbnail}" alt="${video.title}" style="width: 100%; height: 200px; object-fit: cover;">
                <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0, 0, 0, 0.7); border-radius: 50%; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-play" style="color: white; font-size: 20px; margin-left: 4px;"></i>
                </div>
                <div style="position: absolute; bottom: 8px; right: 8px; background: rgba(0, 0, 0, 0.7); color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
                    ${video.duration}
                </div>
                <div style="padding: 16px; background: white;">
                    <h3 style="margin: 0; font-size: 16px;">${video.title}</h3>
                </div>
            </div>
        `).join('');
    }

    playVideo(index) {
        const videos = [
            { title: 'Sarah\'s Journey to MIT', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' },
            { title: 'From India to Oxford', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' },
            { title: 'Tech Career in Silicon Valley', url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }
        ];

        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        modal.innerHTML = `
            <div style="position: relative; width: 90%; max-width: 800px;">
                <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: -40px; right: 0; background: none; border: none; color: white; font-size: 30px; cursor: pointer;">&times;</button>
                <iframe src="${videos[index].url}" style="width: 100%; height: 450px; border: none; border-radius: 8px;" allowfullscreen></iframe>
            </div>
        `;

        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    // 3D Globe with Three.js
    init3DGlobe() {
        // Add Three.js script if not already loaded
        if (typeof THREE === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            script.onload = () => this.create3DGlobe();
            document.head.appendChild(script);
        } else {
            this.create3DGlobe();
        }
    }

    create3DGlobe() {
        // Create globe container
        const globeContainer = document.createElement('div');
        globeContainer.id = 'globeContainer';
        globeContainer.style.cssText = `
            position: absolute;
            top: 0;
            right: 0;
            width: 300px;
            height: 300px;
            opacity: 0.3;
            pointer-events: none;
        `;

        const heroSection = document.querySelector('.hero-section');
        if (heroSection && typeof THREE !== 'undefined') {
            heroSection.style.position = 'relative';
            heroSection.appendChild(globeContainer);

            // Three.js scene setup
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ alpha: true });
            
            renderer.setSize(300, 300);
            renderer.setClearColor(0x000000, 0);
            globeContainer.appendChild(renderer.domElement);

            // Create globe
            const geometry = new THREE.SphereGeometry(1, 32, 32);
            const material = new THREE.MeshPhongMaterial({
                color: 0x6366f1,
                transparent: true,
                opacity: 0.6,
                wireframe: false
            });
            
            const globe = new THREE.Mesh(geometry, material);
            scene.add(globe);

            // Add wireframe
            const wireframeGeometry = new THREE.SphereGeometry(1.01, 16, 16);
            const wireframeMaterial = new THREE.WireframeGeometry(wireframeGeometry);
            const wireframe = new THREE.LineSegments(
                wireframeMaterial,
                new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.3 })
            );
            scene.add(wireframe);

            // Lighting
            const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
            scene.add(ambientLight);
            
            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
            directionalLight.position.set(1, 1, 1);
            scene.add(directionalLight);

            camera.position.z = 3;

            // Animation loop
            const animate = () => {
                requestAnimationFrame(animate);
                
                globe.rotation.y += 0.005;
                wireframe.rotation.y += 0.005;
                wireframe.rotation.x += 0.002;
                
                renderer.render(scene, camera);
            };
            
            animate();
        }
    }

    // GSAP Animations
    initGSAPAnimations() {
        // Add GSAP script if not already loaded
        if (typeof gsap === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
            script.onload = () => this.setupGSAPAnimations();
            document.head.appendChild(script);
        } else {
            this.setupGSAPAnimations();
        }
    }

    setupGSAPAnimations() {
        if (typeof gsap === 'undefined') return;

        // Hero section animations
        gsap.timeline()
            .from('.hero-title', {
                opacity: 0,
                y: 50,
                duration: 1,
                ease: 'power2.out'
            })
            .from('.hero-description', {
                opacity: 0,
                y: 30,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.5')
            .from('.search-container', {
                opacity: 0,
                y: 30,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.3')
            .from('.filter-btn', {
                opacity: 0,
                y: 20,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out'
            }, '-=0.3');

        // Feature cards animation
        gsap.from('.feature-card', {
            opacity: 0,
            y: 50,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.features-section',
                start: 'top 80%'
            }
        });

        // Stats animation
        gsap.from('.stat-item', {
            opacity: 0,
            scale: 0.5,
            duration: 0.8,
            stagger: 0.1,
            ease: 'back.out(1.7)',
            scrollTrigger: {
                trigger: '.stats-section',
                start: 'top 80%'
            }
        });

        // Add ScrollTrigger plugin
        const scrollTriggerScript = document.createElement('script');
        scrollTriggerScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js';
        scrollTriggerScript.onload = () => {
            gsap.registerPlugin(ScrollTrigger);
        };
        document.head.appendChild(scrollTriggerScript);
    }

    // Particle Effects
    initParticleEffects() {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
        `;

        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            heroSection.style.position = 'relative';
            heroSection.appendChild(canvas);

            const ctx = canvas.getContext('2d');
            canvas.width = heroSection.offsetWidth;
            canvas.height = heroSection.offsetHeight;

            const particles = [];
            const particleCount = 50;

            // Create particles
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 3 + 1,
                    speedX: (Math.random() - 0.5) * 0.5,
                    speedY: (Math.random() - 0.5) * 0.5,
                    opacity: Math.random() * 0.5 + 0.2
                });
            }

            // Animate particles
            const animateParticles = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                particles.forEach(particle => {
                    particle.x += particle.speedX;
                    particle.y += particle.speedY;

                    // Wrap around edges
                    if (particle.x > canvas.width) particle.x = 0;
                    if (particle.x < 0) particle.x = canvas.width;
                    if (particle.y > canvas.height) particle.y = 0;
                    if (particle.y < 0) particle.y = canvas.height;

                    // Draw particle
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(99, 102, 241, ${particle.opacity})`;
                    ctx.fill();
                });

                requestAnimationFrame(animateParticles);
            };

            animateParticles();

            // Resize canvas on window resize
            window.addEventListener('resize', () => {
                canvas.width = heroSection.offsetWidth;
                canvas.height = heroSection.offsetHeight;
            });
        }
    }

    // Utility function for notifications
    showNotification(message, type = 'info') {
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#6366f1',
            warning: '#f59e0b'
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-100px);
            background: ${colors[type]};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
            z-index: 1001;
            transition: transform 0.3s ease;
            font-weight: 500;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(-50%) translateY(-100px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the app
const app = new StudyVibeApp();

