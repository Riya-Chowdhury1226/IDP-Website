/**
 * Payment Management System
 * Handles payment processing for course enrollments
 */
class PaymentManager {
    constructor() {
        this.courses = [];
        this.enrollments = [];
        this.selectedCourse = null;
        this.paymentMethods = {
            bkash: { name: 'bKash', icon: 'bkash-icon.png' },
            nagad: { name: 'Nagad', icon: 'nagad-icon.png' },
            card: { name: 'Credit/Debit Card', icon: 'card-icon.png' },
            cash: { name: 'Cash/Bank Transfer', icon: 'cash-icon.png' }
        };
        this.initializeModal();
    }

    async init(courses) {
        this.courses = courses;
        this.setupEventListeners();
        await this.loadEnrollments();
        this.updateEnrollmentStatus();
    }

    async loadEnrollments() {
        try {
            const response = await fetch('../api/payment.php?action=enrollments');
            const result = await response.json();
            
            if (result.status === 'success') {
                this.enrollments = result.data;
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to load enrollments:', error);
            return false;
        }
    }

    updateEnrollmentStatus() {
        // Update UI for enrolled courses
        this.courses.forEach(course => {
            const enrollment = this.enrollments.find(e => e.course_id === course.id);
            const enrollButton = document.querySelector(`[data-course-id="${course.id}"]`);
            
            if (!enrollButton) return;

            if (enrollment) {
                // Course is enrolled
                switch(enrollment.status) {
                    case 'active':
                        enrollButton.textContent = 'Continue Course';
                        enrollButton.classList.remove('btn-primary');
                        enrollButton.classList.add('btn-success');
                        break;
                    case 'completed':
                        enrollButton.textContent = 'Completed';
                        enrollButton.classList.remove('btn-primary');
                        enrollButton.classList.add('btn-info');
                        enrollButton.disabled = true;
                        break;
                    case 'pending':
                        if (enrollment.payment_status === 'pending') {
                            enrollButton.textContent = 'Complete Payment';
                            enrollButton.classList.add('btn-warning');
                        } else {
                            enrollButton.textContent = 'Processing...';
                            enrollButton.disabled = true;
                        }
                        break;
                    case 'suspended':
                        enrollButton.textContent = 'Suspended';
                        enrollButton.classList.add('btn-danger');
                        enrollButton.disabled = true;
                        break;
                }
            } else {
                // Not enrolled
                enrollButton.textContent = 'Enroll Now';
                enrollButton.classList.add('btn-primary');
                enrollButton.disabled = false;
            }
        });
    }

    async checkEnrollmentStatus(courseId) {
        try {
            const response = await fetch(`../api/payment.php?action=enrollment-status&courseId=${courseId}`);
            const result = await response.json();
            
            if (result.status === 'success') {
                return result.data;
            }
            return null;
        } catch (error) {
            console.error('Failed to check enrollment status:', error);
            return null;
        }
    }

    initializeModal() {
        // Create modal if it doesn't exist
        if (!document.getElementById('paymentModal')) {
            const modalHtml = `
                <div id="paymentModal" class="modal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2>Course Payment</h2>
                            <button class="close-modal">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="course-summary"></div>
                            <div class="payment-methods">
                                <h3>Select Payment Method</h3>
                                <div class="payment-options"></div>
                            </div>
                            <div class="payment-forms">
                                <form id="bkashForm" class="payment-form" style="display: none;">
                                    <h4>bKash Payment</h4>
                                    <div class="form-group">
                                        <label for="bkashNumber">bKash Number</label>
                                        <input type="tel" id="bkashNumber" required pattern="[0-9]{11}" maxlength="11">
                                        <div class="error-message"></div>
                                    </div>
                                    <div class="form-group">
                                        <label for="bkashTrxId">Transaction ID</label>
                                        <input type="text" id="bkashTrxId" required pattern="[A-Z0-9]{10}" maxlength="10">
                                        <div class="error-message"></div>
                                    </div>
                                    <button type="submit" class="btn-primary">Confirm Payment</button>
                                </form>

                                <form id="nagadForm" class="payment-form" style="display: none;">
                                    <h4>Nagad Payment</h4>
                                    <div class="form-group">
                                        <label for="nagadNumber">Nagad Number</label>
                                        <input type="tel" id="nagadNumber" required pattern="[0-9]{11}" maxlength="11">
                                        <div class="error-message"></div>
                                    </div>
                                    <div class="form-group">
                                        <label for="nagadTrxId">Transaction ID</label>
                                        <input type="text" id="nagadTrxId" required pattern="[A-Z0-9]{10}" maxlength="10">
                                        <div class="error-message"></div>
                                    </div>
                                    <button type="submit" class="btn-primary">Confirm Payment</button>
                                </form>

                                <form id="cardForm" class="payment-form" style="display: none;">
                                    <h4>Card Payment</h4>
                                    <div class="form-group">
                                        <label for="cardNumber">Card Number</label>
                                        <input type="text" id="cardNumber" required pattern="[0-9]{16}" maxlength="16">
                                        <div class="error-message"></div>
                                    </div>
                                    <div class="form-row">
                                        <div class="form-group half">
                                            <label for="cardExpiry">Expiry (MM/YY)</label>
                                            <input type="text" id="cardExpiry" required pattern="(0[1-9]|1[0-2])\/([0-9]{2})" maxlength="5">
                                            <div class="error-message"></div>
                                        </div>
                                        <div class="form-group half">
                                            <label for="cardCvv">CVV</label>
                                            <input type="password" id="cardCvv" required pattern="[0-9]{3,4}" maxlength="4">
                                            <div class="error-message"></div>
                                        </div>
                                    </div>
                                    <button type="submit" class="btn-primary">Pay Now</button>
                                </form>

                                <form id="cashForm" class="payment-form" style="display: none;">
                                    <h4>Cash/Bank Transfer</h4>
                                    <div class="bank-details">
                                        <p>Please transfer the amount to:</p>
                                        <div class="bank-info">
                                            <p><strong>Bank Name:</strong> Example Bank</p>
                                            <p><strong>Account Name:</strong> EduBridge BD</p>
                                            <p><strong>Account Number:</strong> 1234-5678-9012-3456</p>
                                            <p><strong>Branch:</strong> Main Branch, Dhaka</p>
                                        </div>
                                    </div>
                                    <div class="form-group">
                                        <label for="bankTrxId">Bank Transaction ID/Reference</label>
                                        <input type="text" id="bankTrxId" required>
                                        <div class="error-message"></div>
                                    </div>
                                    <button type="submit" class="btn-primary">Submit Payment Proof</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }
    }

    setupEventListeners() {
        // Modal close button
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closePaymentModal());
        }

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('paymentModal');
            if (e.target === modal) {
                this.closePaymentModal();
            }
        });

        // Setup form submissions
        const forms = document.querySelectorAll('.payment-form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => this.handlePaymentSubmit(e));
        });

        // Input validation
        this.setupInputValidation();
    }

    setupInputValidation() {
        // Card number formatting
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                e.target.value = value;
            });
        }

        // Card expiry formatting (MM/YY)
        const cardExpiry = document.getElementById('cardExpiry');
        if (cardExpiry) {
            cardExpiry.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2);
                }
                e.target.value = value;
            });
        }

        // Mobile number validation
        const mobileInputs = document.querySelectorAll('input[type="tel"]');
        mobileInputs.forEach(input => {
            input.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                e.target.value = value;
                this.validateInput(input);
            });
        });
    }

    validateInput(input) {
        const errorDiv = input.nextElementSibling;
        if (!errorDiv) return;

        if (!input.checkValidity()) {
            if (input.type === 'tel' && input.value.length !== 11) {
                errorDiv.textContent = 'Please enter a valid 11-digit mobile number';
            } else if (input.id === 'cardNumber' && input.value.length !== 16) {
                errorDiv.textContent = 'Please enter a valid 16-digit card number';
            } else if (input.id === 'cardExpiry') {
                const [month, year] = input.value.split('/');
                const now = new Date();
                const currentYear = now.getFullYear() % 100;
                const currentMonth = now.getMonth() + 1;

                if (!month || !year || parseInt(year) < currentYear || 
                    (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                    errorDiv.textContent = 'Please enter a valid expiry date';
                } else {
                    errorDiv.textContent = '';
                }
            } else {
                errorDiv.textContent = input.validationMessage;
            }
            input.classList.add('invalid');
        } else {
            errorDiv.textContent = '';
            input.classList.remove('invalid');
        }
    }

    async openPaymentModal(courseId) {
        // Check enrollment status first
        const enrollmentStatus = await this.checkEnrollmentStatus(courseId);
        if (enrollmentStatus && enrollmentStatus.isEnrolled) {
            if (enrollmentStatus.status === 'active') {
                window.location.href = `course.html?id=${courseId}`;
                return;
            } else if (enrollmentStatus.status === 'pending' && enrollmentStatus.paymentStatus === 'pending') {
                // Resume incomplete payment
                this.selectedCourse = this.courses.find(c => c.id === courseId);
            } else {
                this.showToast('You are already enrolled in this course', 'info');
                return;
            }
        }

        this.selectedCourse = this.courses.find(c => c.id === courseId);
        if (!this.selectedCourse) {
            console.error('Course not found:', courseId);
            return;
        }

        const modal = document.getElementById('paymentModal');
        const courseSummary = modal.querySelector('.course-summary');
        const paymentOptions = modal.querySelector('.payment-options');

        // Update course summary
        courseSummary.innerHTML = `
            <div class="course-payment-details">
                <h3>${this.selectedCourse.name}</h3>
                <p>${this.selectedCourse.description}</p>
                <div class="price-summary">
                    <div class="price-row">
                        <span>Course Price:</span>
                        <span>৳${this.selectedCourse.price.toLocaleString()}</span>
                    </div>
                    ${this.selectedCourse.discount ? `
                        <div class="price-row discount">
                            <span>Discount (${this.selectedCourse.discount}%):</span>
                            <span>-৳${(this.selectedCourse.price * this.selectedCourse.discount / 100).toLocaleString()}</span>
                        </div>
                    ` : ''}
                    <div class="price-row total">
                        <span>Total:</span>
                        <span>৳${(this.selectedCourse.price * (1 - this.selectedCourse.discount/100)).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        `;

        // Update payment methods
        paymentOptions.innerHTML = Object.entries(this.paymentMethods).map(([key, method]) => `
            <div class="payment-method-option" data-method="${key}">
                <img src="../assets/images/payment/${method.icon}" alt="${method.name}">
                <span>${method.name}</span>
            </div>
        `).join('');

        // Add click handlers for payment methods
        const methodOptions = paymentOptions.querySelectorAll('.payment-method-option');
        methodOptions.forEach(option => {
            option.addEventListener('click', () => this.selectPaymentMethod(option.dataset.method));
        });

        // Show modal
        modal.style.display = 'block';
    }

    closePaymentModal() {
        const modal = document.getElementById('paymentModal');
        modal.style.display = 'none';
        
        // Reset forms
        const forms = document.querySelectorAll('.payment-form');
        forms.forEach(form => {
            form.reset();
            form.style.display = 'none';
        });

        // Clear selected payment method
        const methods = document.querySelectorAll('.payment-method-option');
        methods.forEach(method => method.classList.remove('selected'));
    }

    selectPaymentMethod(method) {
        // Update UI to show selected method
        const methods = document.querySelectorAll('.payment-method-option');
        methods.forEach(m => m.classList.remove('selected'));
        const selectedMethod = document.querySelector(`[data-method="${method}"]`);
        if (selectedMethod) {
            selectedMethod.classList.add('selected');
        }

        // Show corresponding form
        const forms = document.querySelectorAll('.payment-form');
        forms.forEach(form => form.style.display = 'none');
        const selectedForm = document.getElementById(`${method}Form`);
        if (selectedForm) {
            selectedForm.style.display = 'block';
        }
    }

    async handlePaymentSubmit(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);

        // Add course and payment info
        formData.append('courseId', this.selectedCourse.id);
        const coursePrice = this.selectedCourse.fee ?? this.selectedCourse.price ?? 0;
        formData.append('amount', coursePrice * (1 - (this.selectedCourse.discount || 0) / 100));
        let methodValue = form.id.replace('Form', '');
        if (methodValue === 'cash') methodValue = 'bank';
        formData.append('method', methodValue);

        try {
            const response = await fetch('../api/payment.php', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.status === 'success') {
                this.showToast('Payment submitted successfully!', 'success');
                this.closePaymentModal();
                
                // Update enrollments and UI
                await this.loadEnrollments();
                this.updateEnrollmentStatus();
                
                // Redirect to course page if payment is completed
                if (result.data.status === 'completed') {
                    window.location.href = `course.html?id=${this.selectedCourse.id}`;
                }
            } else {
                this.showToast(result.message || 'Payment failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Payment error:', error);
            this.showToast('An error occurred while processing payment. Please try again.', 'error');
        }
    }

    showToast(message, type = 'info') {
        // Create toast container if it doesn't exist
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;

        container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }
}

// Initialize PaymentManager globally
window.paymentManager = new PaymentManager();