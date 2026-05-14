/**
 * Course Manager
 * Handles logic for Enrolling, Unenrolling, and Managing Wishlist
 */

const CourseManager = {

    // Enroll in a course (for Internal ID based courses)
    async enroll(courseId, btnElement = null) {
        if (!confirm('Confirm enrollment in this course?')) return;

        this.updateBtn(btnElement, 'loading');

        try {
            const formData = new FormData();
            formData.append('action', 'enroll');
            formData.append('course_id', courseId);

            const res = await fetch('../api/course_actions.php', { method: 'POST', body: formData });
            const data = await res.json();

            if (data.status === 'success') {
                alert(data.message);
                if (window.location.href.includes('dashboard')) {
                    window.location.reload(); // Reload to update lists
                } else if (btnElement) {
                    btnElement.innerHTML = '<i class="fas fa-check"></i> Enrolled';
                    btnElement.disabled = true;
                    btnElement.classList.add('btn-disabled');
                }
            } else {
                alert(data.message);
                this.updateBtn(btnElement, 'reset');
            }
        } catch (e) {
            console.error(e);
            alert("Connection error");
            this.updateBtn(btnElement, 'reset');
        }
    },

    // Unenroll/Drop a Course
    async unenroll(courseId, btnElement = null) {
        if (!confirm('Are you certain you want to drop this course? Your progress will be reset.')) return;

        try {
            const formData = new FormData();
            formData.append('action', 'unenroll');
            formData.append('course_id', courseId);

            const res = await fetch('../api/course_actions.php', { method: 'POST', body: formData });
            const data = await res.json();

            if (data.status === 'success') {
                // If on dashboard, remove the element visually first for smoothness
                if (window.location.href.includes('dashboard')) {
                    // Try to find the card and remove it
                    const card = document.querySelector(`.course-item[data-course-id="${courseId}"]`);
                    if (card) {
                        card.style.opacity = '0';
                        setTimeout(() => card.remove(), 300);
                    } else {
                        window.location.reload();
                    }
                } else {
                    alert(data.message);
                    location.reload();
                }
            } else {
                alert(data.message);
            }
        } catch (e) {
            console.error(e);
        }
    },

    // Save to Wishlist
    async saveToWishlist(courseName, university, country, btnElement = null) {
        this.updateBtn(btnElement, 'loading');

        try {
            const formData = new FormData();
            formData.append('action', 'add_saved');
            formData.append('course_name', courseName);
            formData.append('university', university);
            formData.append('country', country);

            const res = await fetch('../api/course_actions.php', { method: 'POST', body: formData });
            const data = await res.json();

            if (data.status === 'success' || data.status === 'info') {
                this.updateBtn(btnElement, 'saved');
                // Update global counter
                this.updateGlobalWishlistCount(data.count);
            } else {
                alert(data.message);
                this.updateBtn(btnElement, 'reset');
            }
        } catch (e) {
            console.error(e);
            this.updateBtn(btnElement, 'reset');
        }
    },

    // Remove from Wishlist
    async removeFromWishlist(wishlistId, btnElement = null) {
        if (!confirm('Remove from saved list?')) return;

        try {
            const formData = new FormData();
            formData.append('action', 'remove_saved');
            formData.append('wishlist_id', wishlistId);

            const res = await fetch('../api/course_actions.php', { method: 'POST', body: formData });
            const data = await res.json();

            if (data.status === 'success') {
                // Remove Card visually
                const card = document.getElementById(`wishlist-item-${wishlistId}`);
                if (card) {
                    card.style.transition = 'all 0.3s ease';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.9)';
                    setTimeout(() => card.remove(), 300);
                }
                // Update counter
                this.updateGlobalWishlistCount(data.count);
            } else {
                alert(data.message);
            }
        } catch (e) {
            console.error(e);
        }
    },

    // Helper: Update Button State
    updateBtn(btn, state) {
        if (!btn) return;
        if (state === 'loading') {
            btn.dataset.original = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
            btn.disabled = true;
        } else if (state === 'saved') {
            btn.innerHTML = '<i class="fas fa-bookmark"></i> Saved';
            btn.classList.add('active');
        } else if (state === 'reset') {
            if (btn.dataset.original) btn.innerHTML = btn.dataset.original;
            btn.disabled = false;
        }
    },

    // Helper: Update Sidebar Count
    updateGlobalWishlistCount(count) {
        if (count === undefined) return;

        // Update all counters on page
        const counters = document.querySelectorAll('.wishlist-counter-badge');
        counters.forEach(c => {
            c.textContent = count;
            c.style.display = count > 0 ? 'inline-flex' : 'none';
        });
    }
};

window.CourseManager = CourseManager;
