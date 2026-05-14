class CourseManager {
    constructor() {
        this.apiUrl = '../api/courses.php';
        this.courseList = [];
    }

    async init() {
        await this.loadCourses();
        this.renderCourseGrid();
        this.renderTopCourses();
        window.paymentManager.init(this.courseList);
    }

    async loadCourses() {
        try {
            const response = await fetch(this.apiUrl);
            this.courseList = await response.json();
        } catch (error) {
            console.error('Error loading courses:', error);
        }
    }

    renderCourseGrid() {
        const grid = document.getElementById('courseGrid');
        if (!grid) return;

        const categories = [
            {key:'IELTS Preparation',icon:'📘',title:'IELTS & Test Preparation Courses'},
            {key:'English Language',icon:'🗣️',title:'English Language Courses'}
        ];

        grid.innerHTML = categories.map(cat => {
            const courses = this.courseList.filter(c => c.category === cat.key);
            return `
                <div class="course-category-block">
                    <h3 class="course-category-title">${cat.icon} ${cat.title}</h3>
                    <div class="course-category-grid">
                        ${courses.map(course => this.createCourseCard(course)).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }

    renderTopCourses() {
        const grid = document.getElementById('topCoursesGrid');
        if (!grid) return;

        const topCourses = this.courseList.slice(0, 8);
        grid.innerHTML = topCourses.map(course => this.createCourseCard(course)).join('');
    }

    createCourseCard(course) {
        return `
            <div class="course-card pro2025">
                <div class="course-card-header">
                    <h3>${course.name}</h3>
                    <span class="discount-badge" style="${course.discount ? '' : 'display:none;'}">${course.discount}% OFF</span>
                </div>
                <div class="course-card-body">
                    <p class="desc">${course.description}</p>
                    <ul class="course-meta">
                        <li><i class="fas fa-user-tie"></i> ${course.instructor}</li>
                        <li><i class="fas fa-clock"></i> ${course.duration}</li>
                        <li><i class="fas fa-users"></i> ${course.current}/${course.maxStudents} Enrolled</li>
                        <li><i class="fas fa-calendar-alt"></i> ${course.schedule}</li>
                    </ul>
                    <div class="course-price-row">
                        <span class="price">৳${(course.price * (1 - course.discount/100)).toLocaleString()} <span class="old-price" style="${course.discount ? '' : 'display:none;'}">৳${course.price.toLocaleString()}</span></span>
                    </div>
                    <button class="btn-primary enroll-btn" onclick="window.paymentManager.openPaymentModal(${course.id})">Buy/Enroll</button>
                </div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    new CourseManager().init();
});