/**
 * Profile Page JavaScript Functionality
 * EduBridge BD - Profile Management
 * Loads real data from API and manages profile editing
 */

class ProfileManager {
    constructor() {
        this.currentUser = null;
        this.education = [];
        this.preferences = null;
        this.documents = [];
        this.editMode = false;

        // Create toast container if it doesn't exist
        if (!document.getElementById('toast-container')) {
            const toastContainer = document.createElement('div');
            toastContainer.id = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        this.init();
    }

    async init() {
        await this.loadUserData();
        if (!this.currentUser) return;

        this.updateProfileInterface();
        this.setupEventListeners();
        this.initAvatarUpload();

        // Load additional data in parallel
        await Promise.all([
            this.loadEducation(),
            this.loadPreferences(),
            this.loadDocuments()
        ]);
    }

    // ===========================
    // DATA LOADING
    // ===========================

    async loadUserData() {
        try {
            const response = await fetch('../api/profile.php?action=get');
            const result = await response.json();

            if (result.status === 'success' && result.data?.user) {
                this.currentUser = result.data.user;
            } else {
                this.showToast('Session expired. Please log in again.', 'error');
                setTimeout(() => window.location.href = 'login.html', 2000);
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.showToast('Failed to load user data', 'error');
        }
    }

    async loadEducation() {
        try {
            const response = await fetch('../api/profile.php?action=get_education');
            const result = await response.json();

            if (result.status === 'success') {
                this.education = result.data || [];
                this.renderEducation();
            }
        } catch (error) {
            console.error('Error loading education:', error);
        }
    }

    async loadPreferences() {
        try {
            const response = await fetch('../api/profile.php?action=get_preferences');
            const result = await response.json();

            if (result.status === 'success') {
                this.preferences = result.data;
                this.renderPreferences();
            }
        } catch (error) {
            console.error('Error loading preferences:', error);
        }
    }

    async loadDocuments() {
        try {
            const response = await fetch('../api/profile.php?action=get_documents');
            const result = await response.json();

            if (result.status === 'success') {
                this.documents = result.data || [];
                this.renderDocuments();
            }
        } catch (error) {
            console.error('Error loading documents:', error);
        }
    }

    // ===========================
    // PROFILE UI UPDATE
    // ===========================

    updateProfileInterface() {
        if (!this.currentUser) return;

        const firstName = this.currentUser.first_name || '';
        const lastName = this.currentUser.last_name || '';
        const fullName = `${firstName} ${lastName}`.trim() || 'User';
        const avatarName = encodeURIComponent(fullName);

        // Update profile header (these IDs exist in the profile page body, not in the nav)
        const profileNameEl = document.getElementById('profileName');
        const profileEmailEl = document.getElementById('profileEmail');

        if (profileNameEl) profileNameEl.textContent = fullName;
        if (profileEmailEl) profileEmailEl.textContent = this.currentUser.email || '';

        // Update nav elements safely (header-manager.js may have replaced them)
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const dropdownNameEl = document.getElementById('dropdownUserName');

        if (userNameEl) userNameEl.textContent = firstName;
        if (userEmailEl) userEmailEl.textContent = this.currentUser.email || '';
        if (dropdownNameEl) dropdownNameEl.textContent = fullName;

        // Get avatar URL
        let profileImage = this.currentUser.profile_image;
        const defaultAvatarUrls = {
            small: `https://ui-avatars.com/api/?name=${avatarName}&background=6366f1&color=fff&size=40`,
            large: `https://ui-avatars.com/api/?name=${avatarName}&background=6366f1&color=fff&size=50`,
            profile: `https://ui-avatars.com/api/?name=${avatarName}&background=6366f1&color=fff&size=120`
        };

        // Update profile hero avatar (always exists)
        const profileImg = document.querySelector('.profile-img');
        if (profileImg) {
            profileImg.src = profileImage
                ? `../assets/images/students/${profileImage}`
                : defaultAvatarUrls.profile;
        }

        // Update nav avatars safely (may not exist if header-manager replaced them)
        const avatarImg = document.querySelector('.avatar-img');
        const dropdownAvatar = document.querySelector('.dropdown-avatar');
        if (avatarImg) {
            avatarImg.src = profileImage
                ? `../assets/images/students/${profileImage}`
                : defaultAvatarUrls.small;
        }
        if (dropdownAvatar) {
            dropdownAvatar.src = profileImage
                ? `../assets/images/students/${profileImage}`
                : defaultAvatarUrls.large;
        }

        // Update profile stats
        this.updateProfileStats();

        // Populate personal info form
        this.populatePersonalInfoForm();
    }

    updateProfileStats() {
        if (!this.currentUser) return;

        const stats = document.querySelectorAll('.stat-item');
        if (stats.length >= 3) {
            // Applications count
            const appCount = this.currentUser.application_count || 0;
            stats[0].querySelector('.stat-number').textContent = appCount;

            // Enrolled courses count
            const courseCount = this.currentUser.enrolled_courses_count || 0;
            stats[1].querySelector('.stat-number').textContent = courseCount;

            // Profile completion percentage
            const completion = this.currentUser.profile_completion || 0;
            stats[2].querySelector('.stat-number').textContent = completion + '%';
        }
    }

    populatePersonalInfoForm() {
        if (!this.currentUser) return;

        const fields = {
            firstName: this.currentUser.first_name || '',
            lastName: this.currentUser.last_name || '',
            email: this.currentUser.email || '',
            phone: this.currentUser.phone || '',
            dateOfBirth: this.currentUser.date_of_birth || '',
            gender: this.currentUser.gender || '',
            nationality: this.currentUser.nationality || ''
        };

        Object.entries(fields).forEach(([id, value]) => {
            const el = document.getElementById(id);
            if (el) el.value = value;
        });
    }

    // ===========================
    // EDUCATION RENDERING
    // ===========================

    renderEducation() {
        const container = document.querySelector('.education-list');
        if (!container) return;

        if (!this.education || this.education.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 2rem; color: #94a3b8;">
                    <i class="fas fa-graduation-cap" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                    <p>No education records added yet.</p>
                    <button class="btn-primary btn-sm" onclick="profileManager.showAddEducationModal()" style="margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">
                        <i class="fas fa-plus"></i> Add Education
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.education.map(edu => {
            const startYear = edu.start_date ? new Date(edu.start_date).getFullYear() : '';
            const endYear = edu.end_date ? new Date(edu.end_date).getFullYear() : 'Present';
            const duration = startYear ? `${startYear} - ${endYear}` : '';
            const degreeTitle = `${edu.degree}${edu.field_of_study ? ' in ' + edu.field_of_study : ''}`;
            const gradeText = edu.grade ? `${edu.grade_scale ? edu.grade_scale + ': ' : 'Grade: '}${edu.grade}` : '';
            const icon = edu.degree?.toLowerCase().includes('secondary') || edu.degree?.toLowerCase().includes('hsc') || edu.degree?.toLowerCase().includes('ssc')
                ? 'fa-school' : 'fa-university';

            return `
                <div class="education-item" data-id="${edu.id}">
                    <div class="education-icon">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="education-details">
                        <h4>${this.escapeHtml(degreeTitle)}</h4>
                        <p class="institution">${this.escapeHtml(edu.institution || '')}</p>
                        ${duration ? `<p class="duration">${duration}</p>` : ''}
                        ${gradeText ? `<p class="grade">${this.escapeHtml(gradeText)}</p>` : ''}
                    </div>
                    <div style="display: flex; gap: 0.25rem;">
                        <button class="edit-item-btn" onclick="profileManager.showEditEducationModal(${edu.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="edit-item-btn" onclick="profileManager.deleteEducation(${edu.id})" title="Delete" style="color: #ef4444;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ===========================
    // PREFERENCES RENDERING
    // ===========================

    renderPreferences() {
        const form = document.getElementById('preferencesForm');
        if (!form) return;

        const prefs = this.preferences;

        if (!prefs || Object.keys(prefs).length === 0) {
            form.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 2rem; color: #94a3b8;">
                    <i class="fas fa-compass" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                    <p>No study preferences set yet.</p>
                    <button class="btn-primary btn-sm" onclick="profileManager.showEditPreferencesModal()" style="margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">
                        <i class="fas fa-edit"></i> Set Preferences
                    </button>
                </div>
            `;
            return;
        }

        // Parse JSON fields if they're strings
        let countries = prefs.preferred_countries;
        let levels = prefs.preferred_study_levels;
        let fields = prefs.fields_of_interest;
        let intakes = prefs.preferred_intakes;

        if (typeof countries === 'string') try { countries = JSON.parse(countries); } catch(e) { countries = [countries]; }
        if (typeof levels === 'string') try { levels = JSON.parse(levels); } catch(e) { levels = [levels]; }
        if (typeof fields === 'string') try { fields = JSON.parse(fields); } catch(e) { fields = [fields]; }
        if (typeof intakes === 'string') try { intakes = JSON.parse(intakes); } catch(e) { intakes = [intakes]; }

        let html = '';

        if (countries && countries.length > 0) {
            html += `
                <div class="form-group">
                    <label>Preferred Study Destinations</label>
                    <div class="preference-tags">
                        ${countries.map(c => `<span class="preference-tag">${this.escapeHtml(c)}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (levels && levels.length > 0) {
            html += `
                <div class="form-group">
                    <label>Preferred Study Level</label>
                    <div class="preference-tags">
                        ${levels.map(l => `<span class="preference-tag">${this.escapeHtml(this.capitalize(l))}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (fields && fields.length > 0) {
            html += `
                <div class="form-group">
                    <label>Fields of Interest</label>
                    <div class="preference-tags">
                        ${fields.map(f => `<span class="preference-tag">${this.escapeHtml(f)}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (prefs.budget_range) {
            html += `
                <div class="form-group">
                    <label>Budget Range (USD)</label>
                    <div class="preference-tags">
                        <span class="preference-tag">${this.escapeHtml(this.formatBudget(prefs.budget_range))}</span>
                    </div>
                </div>
            `;
        }

        if (intakes && intakes.length > 0) {
            html += `
                <div class="form-group">
                    <label>Preferred Intakes</label>
                    <div class="preference-tags">
                        ${intakes.map(i => `<span class="preference-tag">${this.escapeHtml(this.capitalize(i))}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (prefs.accommodation_preference && prefs.accommodation_preference !== 'any') {
            html += `
                <div class="form-group">
                    <label>Accommodation</label>
                    <div class="preference-tags">
                        <span class="preference-tag">${this.escapeHtml(this.capitalize(prefs.accommodation_preference.replace('-', ' ')))}</span>
                    </div>
                </div>
            `;
        }

        form.innerHTML = html || `
            <div class="empty-state" style="text-align: center; padding: 2rem; color: #94a3b8;">
                <i class="fas fa-compass" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <p>No study preferences set yet.</p>
                <button class="btn-primary btn-sm" onclick="profileManager.showEditPreferencesModal()" style="margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">
                    <i class="fas fa-edit"></i> Set Preferences
                </button>
            </div>
        `;
    }

    // ===========================
    // DOCUMENTS RENDERING
    // ===========================

    renderDocuments() {
        const container = document.querySelector('.documents-list');
        if (!container) return;

        if (!this.documents || this.documents.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 2rem; color: #94a3b8;">
                    <i class="fas fa-file-alt" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                    <p>No documents uploaded yet.</p>
                    <button class="btn-primary btn-sm" onclick="profileManager.showUploadDocumentModal()" style="margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">
                        <i class="fas fa-upload"></i> Upload Document
                    </button>
                </div>
            `;
            return;
        }

        const typeLabels = {
            passport: 'Passport',
            transcript: 'Academic Transcripts',
            certificate: 'Certificate',
            recommendation: 'Recommendation Letter',
            statement: 'Personal Statement',
            resume: 'Resume/CV',
            other: 'Other Document'
        };

        const typeIcons = {
            passport: 'fa-passport',
            transcript: 'fa-file-alt',
            certificate: 'fa-certificate',
            recommendation: 'fa-envelope-open-text',
            statement: 'fa-file-signature',
            resume: 'fa-id-card',
            other: 'fa-file'
        };

        container.innerHTML = this.documents.map(doc => {
            const label = typeLabels[doc.document_type] || doc.document_type;
            const icon = typeIcons[doc.document_type] || 'fa-file-pdf';
            const statusClass = doc.status === 'verified' ? 'verified' : doc.status === 'rejected' ? 'rejected' : 'pending';
            const statusLabel = doc.status === 'verified' ? 'Verified'
                : doc.status === 'rejected' ? 'Rejected'
                : 'Pending Review';

            return `
                <div class="document-item" data-id="${doc.id}">
                    <div class="document-icon">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="document-details">
                        <h4>${this.escapeHtml(label)}</h4>
                        <p>${this.escapeHtml(doc.original_name || doc.file_name)}</p>
                        <span class="document-status ${statusClass}">${statusLabel}</span>
                    </div>
                    <div class="document-actions">
                        <button class="btn-icon" title="Download" onclick="profileManager.downloadDocument(${doc.id}, '${this.escapeAttr(doc.file_name)}')">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn-icon" title="Delete" onclick="profileManager.deleteDocument(${doc.id})" style="color: #ef4444;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ===========================
    // EDUCATION ACTIONS
    // ===========================

    showAddEducationModal() {
        this.showModal('Add Education', `
            <form id="educationForm" class="profile-form">
                <div class="form-group">
                    <label for="eduDegree">Degree *</label>
                    <select id="eduDegree" name="degree" required>
                        <option value="">Select Degree</option>
                        <option value="Secondary School Certificate (SSC)">SSC</option>
                        <option value="Higher Secondary Certificate (HSC)">HSC</option>
                        <option value="Bachelor of Science">Bachelor of Science</option>
                        <option value="Bachelor of Arts">Bachelor of Arts</option>
                        <option value="Bachelor of Business Administration">BBA</option>
                        <option value="Master of Science">Master of Science</option>
                        <option value="Master of Arts">Master of Arts</option>
                        <option value="Master of Business Administration">MBA</option>
                        <option value="PhD">PhD</option>
                        <option value="Diploma">Diploma</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="eduField">Field of Study *</label>
                    <input type="text" id="eduField" name="field_of_study" required placeholder="e.g., Computer Science">
                </div>
                <div class="form-group">
                    <label for="eduInstitution">Institution *</label>
                    <input type="text" id="eduInstitution" name="institution" required placeholder="e.g., Dhaka University">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="eduStartDate">Start Date *</label>
                        <input type="date" id="eduStartDate" name="start_date" required>
                    </div>
                    <div class="form-group">
                        <label for="eduEndDate">End Date</label>
                        <input type="date" id="eduEndDate" name="end_date">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="eduGrade">Grade/GPA</label>
                        <input type="text" id="eduGrade" name="grade" placeholder="e.g., 3.85">
                    </div>
                    <div class="form-group">
                        <label for="eduGradeScale">Grade Scale</label>
                        <input type="text" id="eduGradeScale" name="grade_scale" placeholder="e.g., CGPA 4.00 or GPA 5.00">
                    </div>
                </div>
                <div class="form-actions" style="display: flex;">
                    <button type="submit" class="btn-primary"><i class="fas fa-save"></i> Save</button>
                    <button type="button" class="btn-secondary" onclick="profileManager.closeModal()">Cancel</button>
                </div>
            </form>
        `, (modal) => {
            modal.querySelector('#educationForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.saveEducation(e.target);
            });
        });
    }

    showEditEducationModal(id) {
        const edu = this.education.find(e => e.id == id);
        if (!edu) return;

        this.showModal('Edit Education', `
            <form id="educationForm" class="profile-form">
                <input type="hidden" name="id" value="${edu.id}">
                <div class="form-group">
                    <label for="eduDegree">Degree *</label>
                    <input type="text" id="eduDegree" name="degree" required value="${this.escapeAttr(edu.degree || '')}">
                </div>
                <div class="form-group">
                    <label for="eduField">Field of Study *</label>
                    <input type="text" id="eduField" name="field_of_study" required value="${this.escapeAttr(edu.field_of_study || '')}">
                </div>
                <div class="form-group">
                    <label for="eduInstitution">Institution *</label>
                    <input type="text" id="eduInstitution" name="institution" required value="${this.escapeAttr(edu.institution || '')}">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="eduStartDate">Start Date *</label>
                        <input type="date" id="eduStartDate" name="start_date" required value="${edu.start_date || ''}">
                    </div>
                    <div class="form-group">
                        <label for="eduEndDate">End Date</label>
                        <input type="date" id="eduEndDate" name="end_date" value="${edu.end_date || ''}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="eduGrade">Grade/GPA</label>
                        <input type="text" id="eduGrade" name="grade" value="${this.escapeAttr(edu.grade || '')}">
                    </div>
                    <div class="form-group">
                        <label for="eduGradeScale">Grade Scale</label>
                        <input type="text" id="eduGradeScale" name="grade_scale" value="${this.escapeAttr(edu.grade_scale || '')}">
                    </div>
                </div>
                <div class="form-actions" style="display: flex;">
                    <button type="submit" class="btn-primary"><i class="fas fa-save"></i> Update</button>
                    <button type="button" class="btn-secondary" onclick="profileManager.closeModal()">Cancel</button>
                </div>
            </form>
        `, (modal) => {
            modal.querySelector('#educationForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.updateEducation(e.target);
            });
        });
    }

    async saveEducation(form) {
        const data = Object.fromEntries(new FormData(form).entries());

        try {
            const response = await fetch('../api/profile.php?action=add_education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Education record added!', 'success');
                this.closeModal();
                await this.loadEducation();
            } else {
                this.showToast(result.message || 'Failed to add education', 'error');
            }
        } catch (error) {
            console.error('Error saving education:', error);
            this.showToast('Failed to add education record', 'error');
        }
    }

    async updateEducation(form) {
        const data = Object.fromEntries(new FormData(form).entries());

        try {
            const response = await fetch('../api/profile.php?action=update_education', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Education record updated!', 'success');
                this.closeModal();
                await this.loadEducation();
            } else {
                this.showToast(result.message || 'Failed to update education', 'error');
            }
        } catch (error) {
            console.error('Error updating education:', error);
            this.showToast('Failed to update education record', 'error');
        }
    }

    async deleteEducation(id) {
        if (!confirm('Are you sure you want to delete this education record?')) return;

        try {
            const response = await fetch(`../api/profile.php?action=delete_education&id=${id}`);
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Education record deleted', 'success');
                await this.loadEducation();
            } else {
                this.showToast(result.message || 'Failed to delete', 'error');
            }
        } catch (error) {
            console.error('Error deleting education:', error);
            this.showToast('Failed to delete education record', 'error');
        }
    }

    // ===========================
    // PREFERENCES ACTIONS
    // ===========================

    showEditPreferencesModal() {
        const prefs = this.preferences || {};

        // Parse existing values
        let countries = prefs.preferred_countries || [];
        let levels = prefs.preferred_study_levels || [];
        let fields = prefs.fields_of_interest || [];

        if (typeof countries === 'string') try { countries = JSON.parse(countries); } catch(e) { countries = []; }
        if (typeof levels === 'string') try { levels = JSON.parse(levels); } catch(e) { levels = []; }
        if (typeof fields === 'string') try { fields = JSON.parse(fields); } catch(e) { fields = []; }

        const allCountries = ['Canada', 'Australia', 'United Kingdom', 'United States', 'Germany', 'Japan', 'Malaysia', 'New Zealand', 'Ireland', 'Netherlands'];
        const allLevels = ['bachelor', 'master', 'phd', 'diploma'];
        const budgetOptions = ['0-15000', '15000-30000', '30000-50000', '50000+'];

        this.showModal('Edit Study Preferences', `
            <form id="preferencesEditForm" class="profile-form">
                <div class="form-group">
                    <label>Preferred Countries</label>
                    <div class="checkbox-group" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${allCountries.map(c => `
                            <label class="tag-checkbox ${countries.includes(c) ? 'active' : ''}" style="display: flex; align-items: center; gap: 0.25rem; padding: 0.4rem 0.8rem; border: 1px solid #e2e8f0; border-radius: 20px; cursor: pointer; font-size: 0.85rem; transition: all 0.2s; ${countries.includes(c) ? 'background: #6366f1; color: white; border-color: #6366f1;' : ''}">
                                <input type="checkbox" name="preferred_countries" value="${c}" ${countries.includes(c) ? 'checked' : ''} style="display: none;">
                                ${c}
                            </label>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label>Preferred Study Level</label>
                    <div class="checkbox-group" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${allLevels.map(l => `
                            <label class="tag-checkbox ${levels.includes(l) ? 'active' : ''}" style="display: flex; align-items: center; gap: 0.25rem; padding: 0.4rem 0.8rem; border: 1px solid #e2e8f0; border-radius: 20px; cursor: pointer; font-size: 0.85rem; transition: all 0.2s; ${levels.includes(l) ? 'background: #6366f1; color: white; border-color: #6366f1;' : ''}">
                                <input type="checkbox" name="preferred_study_levels" value="${l}" ${levels.includes(l) ? 'checked' : ''} style="display: none;">
                                ${this.capitalize(l)}
                            </label>
                        `).join('')}
                    </div>
                </div>
                <div class="form-group">
                    <label for="prefFields">Fields of Interest (comma-separated)</label>
                    <input type="text" id="prefFields" name="fields_of_interest" value="${Array.isArray(fields) ? fields.join(', ') : ''}" placeholder="e.g., Computer Science, Data Science, AI">
                </div>
                <div class="form-group">
                    <label for="prefBudget">Budget Range (USD)</label>
                    <select id="prefBudget" name="budget_range">
                        <option value="">Select Budget Range</option>
                        ${budgetOptions.map(b => `<option value="${b}" ${prefs.budget_range === b ? 'selected' : ''}>${this.formatBudget(b)}</option>`).join('')}
                    </select>
                </div>
                <div class="form-actions" style="display: flex;">
                    <button type="submit" class="btn-primary"><i class="fas fa-save"></i> Save Preferences</button>
                    <button type="button" class="btn-secondary" onclick="profileManager.closeModal()">Cancel</button>
                </div>
            </form>
        `, (modal) => {
            // Toggle checkbox label styling
            modal.querySelectorAll('.tag-checkbox').forEach(label => {
                label.addEventListener('click', () => {
                    const checkbox = label.querySelector('input[type="checkbox"]');
                    setTimeout(() => {
                        if (checkbox.checked) {
                            label.style.background = '#6366f1';
                            label.style.color = 'white';
                            label.style.borderColor = '#6366f1';
                        } else {
                            label.style.background = '';
                            label.style.color = '';
                            label.style.borderColor = '#e2e8f0';
                        }
                    }, 10);
                });
            });

            modal.querySelector('#preferencesEditForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.savePreferences(e.target);
            });
        });
    }

    async savePreferences(form) {
        const formData = new FormData(form);

        const data = {
            preferred_countries: formData.getAll('preferred_countries'),
            preferred_study_levels: formData.getAll('preferred_study_levels'),
            fields_of_interest: formData.get('fields_of_interest')
                ? formData.get('fields_of_interest').split(',').map(f => f.trim()).filter(f => f)
                : [],
            budget_range: formData.get('budget_range') || null
        };

        try {
            const response = await fetch('../api/profile.php?action=update_preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Preferences updated!', 'success');
                this.closeModal();
                await this.loadPreferences();
            } else {
                this.showToast(result.message || 'Failed to update preferences', 'error');
            }
        } catch (error) {
            console.error('Error saving preferences:', error);
            this.showToast('Failed to update preferences', 'error');
        }
    }

    // ===========================
    // DOCUMENT ACTIONS
    // ===========================

    showUploadDocumentModal() {
        this.showModal('Upload Document', `
            <form id="documentUploadForm" class="profile-form" enctype="multipart/form-data">
                <div class="form-group">
                    <label for="docType">Document Type *</label>
                    <select id="docType" name="document_type" required>
                        <option value="">Select Type</option>
                        <option value="passport">Passport</option>
                        <option value="transcript">Academic Transcript</option>
                        <option value="certificate">Certificate (IELTS, etc.)</option>
                        <option value="recommendation">Recommendation Letter</option>
                        <option value="statement">Personal Statement</option>
                        <option value="resume">Resume/CV</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="docFile">Select File * (PDF, JPG, PNG, DOC, DOCX - max 10MB)</label>
                    <input type="file" id="docFile" name="document" required accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                           style="padding: 0.75rem; border: 2px dashed #e2e8f0; border-radius: 8px; width: 100%; cursor: pointer; box-sizing: border-box;">
                </div>
                <div class="form-actions" style="display: flex;">
                    <button type="submit" class="btn-primary"><i class="fas fa-upload"></i> Upload</button>
                    <button type="button" class="btn-secondary" onclick="profileManager.closeModal()">Cancel</button>
                </div>
            </form>
        `, (modal) => {
            modal.querySelector('#documentUploadForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.uploadDocumentFile(e.target);
            });
        });
    }

    async uploadDocumentFile(form) {
        const formData = new FormData(form);

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        }

        try {
            const response = await fetch('../api/profile.php?action=upload_document', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Document uploaded successfully!', 'success');
                this.closeModal();
                await this.loadDocuments();
            } else {
                this.showToast(result.message || 'Failed to upload document', 'error');
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            this.showToast('Failed to upload document', 'error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-upload"></i> Upload';
            }
        }
    }

    downloadDocument(id, fileName) {
        const userId = this.currentUser?.id;
        if (!userId) return;
        window.open(`../uploads/documents/${userId}/${fileName}`, '_blank');
    }

    async deleteDocument(id) {
        if (!confirm('Are you sure you want to delete this document?')) return;

        try {
            const response = await fetch(`../api/profile.php?action=delete_document&id=${id}`);
            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Document deleted', 'success');
                await this.loadDocuments();
            } else {
                this.showToast(result.message || 'Failed to delete', 'error');
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            this.showToast('Failed to delete document', 'error');
        }
    }

    // ===========================
    // AVATAR UPLOAD
    // ===========================

    initAvatarUpload() {
        const uploadBtn = document.querySelector('.avatar-edit-btn');
        if (!uploadBtn) return;

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/jpeg,image/png,image/gif';
        fileInput.style.display = 'none';
        uploadBtn.parentNode.appendChild(fileInput);

        uploadBtn.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                // Preview
                const reader = new FileReader();
                reader.onload = (e) => {
                    const profileImg = document.querySelector('.profile-img');
                    if (profileImg) profileImg.src = e.target.result;
                };
                reader.readAsDataURL(file);

                this.handleAvatarUpload(file);
            }
        });
    }

    async handleAvatarUpload(file) {
        if (!file) return;

        if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
            this.showToast('Invalid file type. Only JPG, PNG and GIF allowed.', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            this.showToast('File too large. Maximum size is 5MB.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const response = await fetch('../api/profile.php?action=upload_avatar', {
                method: 'POST',
                body: formData
            });
            const result = await response.json();

            if (result.status === 'success') {
                this.currentUser.profile_image = result.data.profile_image;
                this.showToast('Profile picture updated!', 'success');
                this.updateProfileInterface();
            } else {
                throw new Error(result.message || 'Failed to upload avatar');
            }
        } catch (error) {
            console.error('Error uploading avatar:', error);
            this.showToast(error.message, 'error');
        }
    }

    // ===========================
    // PERSONAL INFO UPDATE
    // ===========================

    setupEventListeners() {
        const personalForm = document.getElementById('personalInfoForm');
        if (personalForm) {
            personalForm.addEventListener('submit', this.handlePersonalInfoUpdate.bind(this));
        }
    }

    async handlePersonalInfoUpdate(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const data = Object.fromEntries(formData.entries());

        const submitBtn = event.target.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        }

        try {
            const response = await fetch('../api/profile.php?action=update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (result.status === 'success') {
                // Merge updated data
                Object.assign(this.currentUser, data);
                this.showToast('Profile updated successfully!', 'success');
                cancelEdit('personal');
                this.updateProfileInterface();

                // Update localStorage for header-manager consistency
                try {
                    const storedUser = localStorage.getItem('user');
                    if (storedUser) {
                        const user = JSON.parse(storedUser);
                        Object.assign(user, data);
                        localStorage.setItem('user', JSON.stringify(user));
                    }
                } catch (e) { /* ignore localStorage errors */ }
            } else {
                throw new Error(result.message || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            this.showToast(error.message, 'error');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-save"></i> Save Changes';
            }
        }
    }

    // ===========================
    // MODAL SYSTEM
    // ===========================

    showModal(title, content, onReady) {
        this.closeModal();

        const overlay = document.createElement('div');
        overlay.id = 'profileModal';
        overlay.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 1rem; backdrop-filter: blur(4px);';

        const modal = document.createElement('div');
        modal.style.cssText = 'background: white; border-radius: 16px; padding: 2rem; max-width: 560px; width: 100%; max-height: 85vh; overflow-y: auto; box-shadow: 0 25px 50px rgba(0,0,0,0.15); animation: modalIn 0.3s ease;';
        modal.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <h3 style="margin: 0; font-size: 1.25rem; font-weight: 700; color: #1e293b;">${title}</h3>
                <button onclick="profileManager.closeModal()" style="background: none; border: none; cursor: pointer; font-size: 1.25rem; color: #94a3b8; padding: 4px;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            ${content}
        `;

        overlay.appendChild(modal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) this.closeModal();
        });

        // Escape key to close
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);

        // Animation styles
        if (!document.getElementById('modal-animation-styles')) {
            const style = document.createElement('style');
            style.id = 'modal-animation-styles';
            style.textContent = '@keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }';
            document.head.appendChild(style);
        }

        document.body.appendChild(overlay);

        if (onReady) onReady(modal);
    }

    closeModal() {
        const modal = document.getElementById('profileModal');
        if (modal) modal.remove();
    }

    // ===========================
    // UTILITY METHODS
    // ===========================

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', 'alert');

        const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';

        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${icon}"></i>
                <span>${message}</span>
                <button type="button" class="toast-close" aria-label="Close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        });

        toastContainer.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 100);

        setTimeout(() => {
            if (toast.isConnected) {
                toast.classList.remove('show');
                setTimeout(() => { if (toast.isConnected) toast.remove(); }, 300);
            }
        }, 5000);
    }

    escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    escapeAttr(str) {
        if (!str) return '';
        return str.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    formatBudget(range) {
        if (!range) return '';
        const map = {
            '0-15000': '$0 - $15,000',
            '15000-30000': '$15,000 - $30,000',
            '30000-50000': '$30,000 - $50,000',
            '50000+': '$50,000+'
        };
        return map[range] || range;
    }

    async logout() {
        if (window.headerManager && typeof window.headerManager.logout === 'function') {
            return window.headerManager.logout();
        }
        localStorage.removeItem('user');
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

// ===========================
// GLOBAL FUNCTIONS (called from HTML)
// ===========================

function enableEditMode() {
    editSection('personal');
}

function editSection(section) {
    if (section === 'personal') {
        const form = document.getElementById('personalInfoForm');
        if (!form) return;
        const inputs = form.querySelectorAll('input, select');
        const actions = form.querySelector('.form-actions');

        inputs.forEach(input => {
            if (input.name === 'email') return; // Keep email readonly
            input.removeAttribute('readonly');
            input.removeAttribute('disabled');
            input.style.background = '#ffffff';
            input.style.border = '2px solid #e2e8f0';
        });

        if (actions) actions.style.display = 'flex';

        const editBtn = document.querySelector('.profile-card .edit-section-btn');
        if (editBtn) {
            editBtn.innerHTML = '<i class="fas fa-times"></i>';
            editBtn.onclick = () => cancelEdit('personal');
        }
    } else if (section === 'preferences') {
        if (profileManager) profileManager.showEditPreferencesModal();
    } else if (section === 'education') {
        if (profileManager) profileManager.showAddEducationModal();
    }
}

function cancelEdit(section) {
    if (section === 'personal') {
        const form = document.getElementById('personalInfoForm');
        if (!form) return;
        const inputs = form.querySelectorAll('input, select');
        const actions = form.querySelector('.form-actions');

        inputs.forEach(input => {
            input.setAttribute('readonly', '');
            if (input.tagName === 'SELECT') input.setAttribute('disabled', '');
            input.style.background = '#F9F9F9';
            input.style.border = '1px solid #e2e8f0';
        });

        if (actions) actions.style.display = 'none';

        if (profileManager?.currentUser) {
            profileManager.populatePersonalInfoForm();
        }

        const editBtn = document.querySelector('.profile-card .edit-section-btn');
        if (editBtn) {
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            editBtn.onclick = () => editSection('personal');
        }
    }
}

function downloadProfile() {
    if (profileManager) profileManager.showToast('Profile download feature coming soon!', 'info');
}

function uploadDocument() {
    if (profileManager) profileManager.showUploadDocumentModal();
}

function changePassword() {
    if (profileManager) profileManager.showToast('Password change feature coming soon!', 'info');
}

function enable2FA() {
    if (profileManager) profileManager.showToast('Two-factor authentication setup coming soon!', 'info');
}

function manageNotifications() {
    if (profileManager) profileManager.showToast('Notification management coming soon!', 'info');
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdownMenu');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
}

function logout() {
    if (profileManager) profileManager.logout();
}

// Initialize
let profileManager;
document.addEventListener('DOMContentLoaded', function () {
    profileManager = new ProfileManager();
});

// Profile-specific CSS
if (!document.querySelector('#profile-styles')) {
    const profileStyles = document.createElement('style');
    profileStyles.id = 'profile-styles';
    profileStyles.textContent = `
        .breadcrumb {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: #64748b;
            font-size: 0.875rem;
        }
        
        .breadcrumb a {
            color: #6366f1;
            text-decoration: none;
            font-weight: 500;
        }
        
        .breadcrumb a:hover {
            color: #4f46e5;
        }
        
        .profile-header {
            margin-bottom: 2rem;
        }
        
        .profile-hero {
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border-radius: 20px;
            padding: 2rem;
            color: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 10px 30px rgba(99, 102, 241, 0.3);
        }
        
        .profile-avatar-section {
            display: flex;
            align-items: center;
            gap: 2rem;
        }
        
        .profile-avatar-large {
            position: relative;
        }
        
        .profile-img {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            border: 4px solid rgba(255, 255, 255, 0.2);
            object-fit: cover;
        }
        
        .avatar-edit-btn {
            position: absolute;
            bottom: 5px;
            right: 5px;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(10px);
            transition: all 0.3s ease;
        }
        
        .avatar-edit-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .profile-name {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
        }
        
        .profile-email {
            font-size: 1.1rem;
            opacity: 0.9;
            margin-bottom: 1rem;
        }
        
        .profile-stats {
            display: flex;
            gap: 2rem;
        }
        
        .stat-item {
            text-align: center;
            background: rgba(255,255,255,0.15);
            padding: 0.75rem 1.25rem;
            border-radius: 12px;
            min-width: 80px;
        }
        
        .stat-number {
            display: block;
            font-size: 1.5rem;
            font-weight: 700;
        }
        
        .stat-label {
            font-size: 0.75rem;
            opacity: 0.8;
        }
        
        .profile-actions {
            display: flex;
            gap: 1rem;
        }
        
        .profile-content {
            margin-bottom: 2rem;
        }
        
        .profile-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 2rem;
        }
        
        .profile-card {
            position: relative;
        }
        
        .edit-section-btn {
            background: none;
            border: none;
            color: #6366f1;
            cursor: pointer;
            padding: 0.5rem;
            border-radius: 8px;
            transition: all 0.3s ease;
        }
        
        .edit-section-btn:hover {
            background: #f1f5f9;
        }
        
        .profile-form .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
            margin-bottom: 1rem;
        }
        
        .profile-form .form-group {
            margin-bottom: 1rem;
        }
        
        .profile-form label {
            display: block;
            font-weight: 600;
            color: #374151;
            margin-bottom: 0.5rem;
            font-size: 0.875rem;
        }
        
        .profile-form input,
        .profile-form select {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: #F9F9F9;
            font-size: 0.875rem;
            transition: all 0.3s ease;
            box-sizing: border-box;
        }
        
        .profile-form input:focus,
        .profile-form select:focus {
            outline: none;
            border-color: #6366f1;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }
        
        .form-actions {
            display: flex;
            gap: 1rem;
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px solid #e2e8f0;
        }
        
        .education-list,
        .documents-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        
        .education-item,
        .document-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: #F9F9F9;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
        }
        
        .education-icon,
        .document-icon {
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.25rem;
            flex-shrink: 0;
        }
        
        .education-details,
        .document-details {
            flex: 1;
            min-width: 0;
        }
        
        .education-details h4,
        .document-details h4 {
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 0.25rem;
        }
        
        .institution,
        .document-details p {
            color: #64748b;
            font-size: 0.875rem;
            margin-bottom: 0.25rem;
        }
        
        .duration,
        .grade {
            color: #64748b;
            font-size: 0.75rem;
        }
        
        .edit-item-btn,
        .btn-icon {
            background: none;
            border: none;
            color: #6366f1;
            cursor: pointer;
            padding: 0.5rem;
            border-radius: 8px;
            transition: all 0.3s ease;
        }
        
        .edit-item-btn:hover,
        .btn-icon:hover {
            background: #f1f5f9;
        }
        
        .document-status {
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 600;
        }
        
        .document-status.verified {
            background: #d1fae5;
            color: #065f46;
        }
        
        .document-status.pending {
            background: #fef3c7;
            color: #92400e;
        }
        
        .document-status.rejected {
            background: #fee2e2;
            color: #991b1b;
        }
        
        .document-actions {
            display: flex;
            gap: 0.5rem;
        }
        
        .preference-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            margin-top: 0.5rem;
        }
        
        .preference-tag {
            padding: 0.5rem 1rem;
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            color: white;
            border-radius: 20px;
            font-size: 0.875rem;
            font-weight: 500;
        }
        
        .security-options {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
        }
        
        .security-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem;
            background: #F9F9F9;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
        }
        
        .security-info h4 {
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 0.25rem;
        }
        
        .security-info p {
            color: #64748b;
            font-size: 0.875rem;
        }
        
        .dropdown-item.active {
            background: #f1f5f9;
            color: #6366f1;
        }
        
        .empty-state {
            padding: 2rem;
            text-align: center;
            color: #94a3b8;
        }
        
        @media (max-width: 768px) {
            .profile-hero {
                flex-direction: column;
                gap: 2rem;
                text-align: center;
            }
            
            .profile-avatar-section {
                flex-direction: column;
                text-align: center;
            }
            
            .profile-grid {
                grid-template-columns: 1fr;
            }
            
            .profile-form .form-row {
                grid-template-columns: 1fr;
            }
            
            .form-actions {
                flex-direction: column;
            }
            
            .security-item {
                flex-direction: column;
                gap: 1rem;
                text-align: center;
            }
        }
    `;
    document.head.appendChild(profileStyles);
}
