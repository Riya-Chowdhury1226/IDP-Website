class PaymentManager {
    constructor() {
        this.apiUrl = '../api/payment.php';
        this.courseList = []; // This should be loaded from an API
    }

    async init(courseList) {
        this.courseList = courseList;
    }

    openPaymentModal(courseId) {
        const course = this.courseList.find(c => c.id === courseId);
        if (!course) return;

        const modal = document.getElementById('paymentModal');
        const body = document.getElementById('paymentModalBody');
        if (!modal || !body) return;

        body.innerHTML = `
            <h2>Pay for: ${course.name}</h2>
            <form id="paymentForm">
                <div class="form-group">
                    <label>Payment Method</label>
                    <select name="method" required onchange="paymentManager.togglePaymentFields(this.value)">
                        <option value="">Select</option>
                        <option value="bkash">bKash</option>
                        <option value="nagad">Nagad</option>
                        <option value="card">Card</option>
                        <option value="cash">Cash</option>
                    </select>
                </div>
                <div id="paymentFields"></div>
                <input type="hidden" name="courseId" value="${course.id}">
                <input type="hidden" name="courseName" value="${course.name}">
                <input type="hidden" name="amount" value="${(course.price * (1 - course.discount/100))}">
                <button type="submit" class="btn-primary pay-btn">Simulate Payment</button>
            </form>
            <div id="paymentResult"></div>
        `;
        modal.style.display = 'block';
        document.getElementById('paymentForm').onsubmit = this.simulatePayment.bind(this);
    }

    closePaymentModal() {
        document.getElementById('paymentModal').style.display = 'none';
    }

    togglePaymentFields(method) {
        const fields = {
            bkash: `<div class='form-group'><label>bKash Number</label><input type='text' name='bkash_number' required pattern='01[3-9][0-9]{8}' placeholder='01XXXXXXXXX'></div><div class='form-group'><label>Transaction ID</label><input type='text' name='trxid' required placeholder='e.g. 8A1B2C3D4E'></div>`,
            nagad: `<div class='form-group'><label>Nagad Number</label><input type='text' name='nagad_number' required pattern='01[3-9][0-9]{8}' placeholder='01XXXXXXXXX'></div><div class='form-group'><label>Transaction ID</label><input type='text' name='trxid' required placeholder='e.g. 8A1B2C3D4E'></div>`,
            card: `<div class='form-group'><label>Card Number</label><input type='text' name='card_number' required pattern='[0-9]{16}' placeholder='XXXX XXXX XXXX XXXX'></div><div class='form-group'><label>Expiry</label><input type='text' name='expiry' required placeholder='MM/YY'></div><div class='form-group'><label>CVV</label><input type='password' name='cvv' required pattern='[0-9]{3}' placeholder='CVV'></div>`,
            cash: `<div class='form-group'><label>Cash Payment Note</label><input type='text' name='cash_note' placeholder='e.g. Will pay at office'></div>`
        };
        document.getElementById('paymentFields').innerHTML = fields[method] || '';
    }

    async simulatePayment(e) {
        e.preventDefault();
        const form = e.target;
        const data = Object.fromEntries(new FormData(form).entries());
        const resultDiv = document.getElementById('paymentResult');
        resultDiv.innerHTML = '<div class="loading-msg">Processing payment...</div>';
        form.querySelector('.pay-btn').disabled = true;

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.status === 'success') {
                resultDiv.innerHTML = `<div class='success-msg'>${result.data.message}</div>`;
            } else {
                resultDiv.innerHTML = `<div class='error-msg'>${result.message}</div>`;
                form.querySelector('.pay-btn').disabled = false;
            }
        } catch (error) {
            resultDiv.innerHTML = `<div class='error-msg'>Network error. Please try again.</div>`;
            form.querySelector('.pay-btn').disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    window.paymentManager = new PaymentManager();
});