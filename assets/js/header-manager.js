/**
 * Global Header Manager
 * Handles authentication state and user navigation in the header across all pages.
 * Replaces ad-hoc header management in individual page scripts.
 */

class HeaderManager {
    constructor() {
        this.currentUser = null;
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
        this.injectStyles();
        await this.checkAuthStatus();
    }

    injectStyles() {
        if (document.getElementById('hm-styles')) return;

        const styles = `
            /* Header Manager Styles */
            .hm-user-section {
                display: flex;
                align-items: center;
                gap: 16px;
            }

            .hm-quick-actions {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-right: 16px;
                padding-right: 16px;
                border-right: 1px solid #e5e7eb;
            }

            .hm-action-btn {
                width: 40px;
                height: 40px;
                border-radius: 12px;
                background: #f8fafc;
                color: #64748b;
                display: flex;
                align-items: center;
                justify-content: center;
                text-decoration: none !important;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                border: 1px solid #e2e8f0;
                cursor: pointer;
                position: relative;
                padding: 0;
            }

            .hm-action-btn:hover {
                background: #fff;
                color: #6366f1;
                border-color: #6366f1;
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(99, 102, 241, 0.15);
            }

            .hm-action-btn:active {
                transform: translateY(0);
            }

            .hm-action-btn i {
                font-size: 1.1rem;
            }

            .hm-badge {
                position: absolute;
                top: -4px;
                right: -4px;
                background: #ef4444;
                color: white;
                font-size: 0.65rem;
                font-weight: 700;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 2px solid white;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }

            .hm-avatar {
                width: 40px;
                height: 40px;
                border-radius: 50%;
                object-fit: cover;
                border: 2px solid #fff;
                box-shadow: 0 0 0 2px #e5e7eb;
                transition: all 0.2s ease;
            }

            .hm-user-trigger {
                display: flex;
                align-items: center;
                gap: 10px;
                cursor: pointer;
                padding: 4px;
                border-radius: 24px;
                transition: all 0.2s ease;
            }

            .hm-user-trigger:hover .hm-avatar {
                box-shadow: 0 0 0 2px #6366f1;
            }

            .hm-user-info {
                display: flex;
                flex-direction: column;
                line-height: 1.2;
                margin-right: 4px;
            }

            .hm-name {
                font-weight: 600;
                color: #1e293b;
                font-size: 0.9rem;
            }

            .hm-role {
                font-size: 0.75rem;
                color: #64748b;
            }

            @media (max-width: 768px) {
                .hm-user-info, .hm-quick-actions {
                    display: none;
                }
            }
        `;

        const styleSheet = document.createElement("style");
        styleSheet.id = "hm-styles";
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    async checkAuthStatus() {
        try {
            // Retrieve user from localStorage for immediate UI update (prevents flickering)
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                this.currentUser = JSON.parse(storedUser);
                this.updateHeaderUI(true);
            }

            // Verify with server
            const response = await fetch(`${this.apiBase}/auth_api.php?action=current_user&_t=${Date.now()}`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Cache-Control': 'no-cache' }
            });
            const result = await response.json();

            if (result.status === 'success' && result.data && result.data.user) {
                this.currentUser = result.data.user;
                // Update localStorage to keep it fresh
                localStorage.setItem('user', JSON.stringify(this.currentUser));
                this.updateHeaderUI(true);
            } else {
                // Session invalid or expired
                this.currentUser = null;
                localStorage.removeItem('user');
                this.updateHeaderUI(false);
            }
        } catch (error) {
            console.error('Auth verification failed:', error);
            // Fallback to logged out state if verification fails
            // But don't clear localStorage immediately in case it's just a network blip
            if (!this.currentUser) {
                this.updateHeaderUI(false);
            }
        }
    }

    updateHeaderUI(isLoggedIn) {
        const navActions = document.querySelector('.nav-actions');
        if (!navActions) return;

        if (isLoggedIn && this.currentUser) {
            const fullName = `${this.currentUser.first_name} ${this.currentUser.last_name || ''}`;
            const avatarUrl = this.currentUser.profile_image
                ? `../assets/images/students/${this.currentUser.profile_image}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=6366f1&color=fff&size=40`;

            // Build absolute paths for links
            const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';

            navActions.innerHTML = `
                <div class="hm-user-section">
                    <div class="hm-quick-actions">
                        <a href="${basePath}applications.html" class="hm-action-btn" title="My Applications">
                            <i class="fas fa-file-alt"></i>
                        </a>
                        <a href="${basePath}enrolled-courses.html" class="hm-action-btn" title="Enrolled Courses">
                            <i class="fas fa-graduation-cap"></i>
                        </a>
                        <button class="hm-action-btn" onclick="openWishlist()" title="Wishlist">
                            <i class="fas fa-heart"></i>
                            <span class="hm-badge wishlist-count">0</span>
                        </button>
                    </div>
                    
                    <div class="user-profile-dropdown" style="position: relative;">
                        <div class="hm-user-trigger" onclick="headerManager.toggleUserMenu()">
                            <img src="${avatarUrl}" alt="Profile" class="hm-avatar">
                            <div class="hm-user-info">
                                <span class="hm-name">${this.currentUser.first_name}</span>
                                <span class="hm-role">Student</span>
                            </div>
                            <i class="fas fa-chevron-down" style="font-size: 0.8rem; color: #64748b;"></i>
                        </div>
                        
                        <div class="user-dropdown-menu" id="headerUserDropdown" style="
                            display: none;
                            position: absolute;
                            top: 120%;
                            right: 0;
                            width: 260px;
                            background: white;
                            border-radius: 12px;
                            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                            border: 1px solid #f3f4f6;
                            z-index: 1000;
                            overflow: hidden;
                        ">
                            <div class="dropdown-header" style="padding: 16px; background: #f9fafb; border-bottom: 1px solid #f3f4f6;">
                                <div class="user-details" style="display: flex; align-items: center; gap: 12px;">
                                    <img src="${avatarUrl}" alt="Profile" style="width: 48px; height: 48px; border-radius: 50%;">
                                    <div class="dropdown-info" style="overflow: hidden;">
                                        <span style="display: block; font-weight: 600; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${fullName}</span>
                                        <span style="display: block; font-size: 0.8rem; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${this.currentUser.email}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div style="padding: 8px;">
                                <a href="${basePath}dashboard.html" class="dropdown-item" style="display: flex; align-items: center; gap: 10px; padding: 10px; color: #374151; text-decoration: none; border-radius: 6px; transition: background 0.2s;">
                                    <i class="fas fa-tachometer-alt" style="width: 20px; color: #6b7280;"></i>
                                    <span>Dashboard</span>
                                </a>
                                <a href="${basePath}profile.html" class="dropdown-item" style="display: flex; align-items: center; gap: 10px; padding: 10px; color: #374151; text-decoration: none; border-radius: 6px; transition: background 0.2s;">
                                    <i class="fas fa-user" style="width: 20px; color: #6b7280;"></i>
                                    <span>My Profile</span>
                                </a>
                                <a href="${basePath}applications.html" class="dropdown-item" style="display: flex; align-items: center; gap: 10px; padding: 10px; color: #374151; text-decoration: none; border-radius: 6px; transition: background 0.2s;">
                                    <i class="fas fa-file-alt" style="width: 20px; color: #6b7280;"></i>
                                    <span>My Applications</span>
                                </a>
                                <a href="${basePath}settings.html" class="dropdown-item" style="display: flex; align-items: center; gap: 10px; padding: 10px; color: #374151; text-decoration: none; border-radius: 6px; transition: background 0.2s;">
                                    <i class="fas fa-cog" style="width: 20px; color: #6b7280;"></i>
                                    <span>Settings</span>
                                </a>
                                
                                <div style="height: 1px; background: #f3f4f6; margin: 8px 0;"></div>
                                
                                <button onclick="headerManager.logout()" class="dropdown-item logout-btn" style="width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px; color: #ef4444; border: none; background: none; cursor: pointer; text-align: left; border-radius: 6px; transition: background 0.2s;">
                                    <i class="fas fa-sign-out-alt" style="width: 20px;"></i>
                                    <span>Logout</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Mobile Menu Toggle -->
                    <div class="mobile-menu-toggle" onclick="toggleMobileMenu()">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            `;

            // Add hover effects for dropdown items
            document.querySelectorAll('.dropdown-item').forEach(item => {
                item.addEventListener('mouseenter', () => item.style.backgroundColor = '#f3f4f6');
                item.addEventListener('mouseleave', () => item.style.backgroundColor = 'transparent');
            });

        } else {
            // Show Login/Signup buttons
            const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';

            navActions.innerHTML = `
                <button class="btn-secondary" onclick="openWishlist()" title="Wishlist">
                    <i class="fas fa-heart"></i> <span class="wishlist-count">0</span>
                </button>
                <a href="${basePath}login.html" class="btn-secondary">
                    <i class="fas fa-user-circle"></i> Login
                </a>
                <a href="${basePath}signup.html" class="btn-primary">
                    <i class="fas fa-rocket"></i> GET STARTED
                </a>
                
                <!-- Mobile Menu Toggle -->
                <div class="mobile-menu-toggle" onclick="toggleMobileMenu()">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            `;
        }

        // Setup dropdown close on outside click
        document.addEventListener('click', (e) => {
            const dropdown = document.getElementById('headerUserDropdown');
            const toggle = document.querySelector('.user-profile-dropdown');
            if (dropdown && toggle && !toggle.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
    }

    toggleUserMenu() {
        const dropdown = document.getElementById('headerUserDropdown');
        if (dropdown) {
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        }
    }

    async logout() {
        // Delegate to global authManager if available
        if (window.authManager && typeof window.authManager.logout === 'function') {
            return window.authManager.logout();
        }
        // Fallback: directly clear and redirect
        localStorage.removeItem('user');
        sessionStorage.clear();
        const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';
        window.location.href = basePath + 'login.html';
    }
}

// Initialize on page load
const headerManager = new HeaderManager();
