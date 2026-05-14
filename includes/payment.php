<?php
require_once __DIR__ . '/error-handler.php';
require_once __DIR__ . '/database.php';

class Payment {
    private $db;
    private $logger;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->logger = new ErrorHandler();
    }

    /**
     * Validate and sanitize payment data
     */
    private function validatePaymentData($data) {
        $errors = [];

        // Required fields
        if (empty($data['user_id'])) {
            $errors['user_id'] = 'User ID is required';
        }

        if (empty($data['course_id'])) {
            $errors['course_id'] = 'Course ID is required';
        }

        if (empty($data['method'])) {
            $errors['method'] = 'Payment method is required';
        }

        if (empty($data['amount']) || !is_numeric($data['amount']) || $data['amount'] <= 0) {
            $errors['amount'] = 'Invalid amount';
        }

        // Validate payment method
        $validMethods = ['bkash', 'nagad', 'card', 'bank'];
        if (!empty($data['method']) && !in_array($data['method'], $validMethods)) {
            $errors['method'] = 'Invalid payment method';
        }

        // Method-specific validation
        if (!empty($data['method'])) {
            switch ($data['method']) {
                case 'bkash':
                case 'nagad':
                    if (empty($data['payment_info']['mobile'])) {
                        $errors['mobile'] = 'Mobile number is required';
                    } elseif (!preg_match('/^[0-9]{11}$/', $data['payment_info']['mobile'])) {
                        $errors['mobile'] = 'Invalid mobile number format';
                    }
                    if (empty($data['payment_info']['trxId'])) {
                        $errors['trxId'] = 'Transaction ID is required';
                    } elseif (!preg_match('/^[A-Z0-9]{10}$/', $data['payment_info']['trxId'])) {
                        $errors['trxId'] = 'Invalid transaction ID format';
                    }
                    break;

                case 'card':
                    if (empty($data['payment_info']['cardLast4'])) {
                        $errors['cardNumber'] = 'Card number is required';
                    }
                    if (empty($data['payment_info']['expiry'])) {
                        $errors['expiry'] = 'Card expiry is required';
                    } elseif (!preg_match('/^(0[1-9]|1[0-2])\/([0-9]{2})$/', $data['payment_info']['expiry'])) {
                        $errors['expiry'] = 'Invalid expiry date format';
                    }
                    break;

                case 'bank':
                    if (empty($data['payment_info']['bankTrxId'])) {
                        $errors['bankTrxId'] = 'Bank transaction reference is required';
                    }
                    break;
            }
        }

        return ['valid' => empty($errors), 'errors' => $errors];
    }

    /**
     * Create a new payment record
     */
    public function createPayment($data) {
        try {
            $validation = $this->validatePaymentData($data);
            if (!$validation['valid']) {
                return ['success' => false, 'errors' => $validation['errors']];
            }

            $this->db->beginTransaction();

            // Server-side price verification: ensure amount matches course fee
            $stmtCourse = $this->db->prepare("SELECT fee FROM courses WHERE id = ?");
            $stmtCourse->execute([$data['course_id']]);
            $course = $stmtCourse->fetch(PDO::FETCH_ASSOC);
            
            if (!$course) {
                return ['success' => false, 'errors' => ['course_id' => 'Course not found']];
            }
            
            $expectedAmount = floatval($course['fee']);
            $submittedAmount = floatval($data['amount']);
            
            if (abs($expectedAmount - $submittedAmount) > 0.01) {
                return ['success' => false, 'errors' => ['amount' => 'Amount does not match course fee']];
            }

            // Insert payment record
            $stmt = $this->db->prepare("
                INSERT INTO payment_records (
                    user_id, 
                    course_id, 
                    amount, 
                    method, 
                    transaction_id, 
                    payment_info,
                    status,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
            ");

            $paymentInfo = json_encode($data['payment_info']);
            $initialStatus = 'pending';

            $stmt->execute([
                $data['user_id'],
                $data['course_id'],
                $data['amount'],
                $data['method'],
                $data['transaction_id'],
                $paymentInfo,
                $initialStatus
            ]);

            $paymentId = $this->db->lastInsertId();

            // Create enrollment record
            $stmt = $this->db->prepare("
                INSERT INTO course_enrollments (
                    user_id,
                    course_id,
                    payment_id,
                    status,
                    enrolled_at
                ) VALUES (?, ?, ?, 'pending', NOW())
            ");

            $stmt->execute([
                $data['user_id'],
                $data['course_id'],
                $paymentId
            ]);

            $this->db->commit();

            // Log successful payment
            $this->logger->log("Payment created successfully. ID: {$paymentId}, User: {$data['user_id']}, Course: {$data['course_id']}, Amount: {$data['amount']}", 'payment');

            return [
                'success' => true,
                'data' => [
                    'payment_id' => $paymentId,
                    'status' => $initialStatus,
                    'message' => 'Payment submitted successfully'
                ]
            ];

        } catch (Exception $e) {
            $this->db->rollBack();
            $this->logger->log("Payment error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Payment processing failed. Please try again.']
            ];
        }
    }

    /**
     * Update payment status
     */
    public function updatePaymentStatus($paymentId, $status, $transactionInfo = null) {
        try {
            $validStatuses = ['pending', 'processing', 'completed', 'failed', 'refunded'];
            if (!in_array($status, $validStatuses)) {
                throw new Exception("Invalid payment status");
            }

            $this->db->beginTransaction();

            $sql = "UPDATE payment_records SET status = ?, updated_at = NOW()";
            $params = [$status];

            if ($transactionInfo) {
                $sql .= ", transaction_info = ?";
                $params[] = json_encode($transactionInfo);
            }

            $sql .= " WHERE id = ?";
            $params[] = $paymentId;

            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);

            // If payment is completed, update enrollment status
            if ($status === 'completed') {
                $stmt = $this->db->prepare("
                    UPDATE course_enrollments 
                    SET status = 'active' 
                    WHERE payment_id = ?
                ");
                $stmt->execute([$paymentId]);
            }

            $this->db->commit();

            // Log status update
            $this->logger->log("Payment status updated. ID: {$paymentId}, Status: {$status}", 'payment');

            return [
                'success' => true,
                'message' => 'Payment status updated successfully'
            ];

        } catch (Exception $e) {
            $this->db->rollBack();
            $this->logger->log("Payment status update error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Failed to update payment status']
            ];
        }
    }

    /**
     * Get payment by ID
     */
    public function getPayment($paymentId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    p.*,
                    c.name as course_name,
                    c.fee as course_price,
                    u.email as user_email
                FROM payment_records p
                LEFT JOIN courses c ON p.course_id = c.id
                LEFT JOIN users u ON p.user_id = u.id
                WHERE p.id = ?
            ");

            $stmt->execute([$paymentId]);
            $payment = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$payment) {
                throw new Exception("Payment not found");
            }

            // Decode JSON fields
            $payment['payment_info'] = json_decode($payment['payment_info'], true);
            if (isset($payment['transaction_info'])) {
                $payment['transaction_info'] = json_decode($payment['transaction_info'], true);
            }

            return [
                'success' => true,
                'data' => $payment
            ];

        } catch (Exception $e) {
            $this->logger->log("Get payment error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Failed to retrieve payment information']
            ];
        }
    }

    /**
     * Get user's payment history
     */
    public function getUserPayments($userId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    p.*,
                    c.name as course_name,
                    c.fee as course_price
                FROM payment_records p
                LEFT JOIN courses c ON p.course_id = c.id
                WHERE p.user_id = ?
                ORDER BY p.created_at DESC
            ");

            $stmt->execute([$userId]);
            $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Decode JSON fields for each payment
            foreach ($payments as &$payment) {
                $payment['payment_info'] = json_decode($payment['payment_info'], true);
                if (isset($payment['transaction_info'])) {
                    $payment['transaction_info'] = json_decode($payment['transaction_info'], true);
                }
            }

            return [
                'success' => true,
                'data' => $payments
            ];

        } catch (Exception $e) {
            $this->logger->log("Get user payments error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Failed to retrieve payment history']
            ];
        }
    }

    /**
     * Get user's course enrollments
     */
    public function getUserEnrollments($userId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    e.*,
                    c.name as course_name,
                    c.description as course_description,
                    c.instructor,
                    c.duration,
                    c.schedule,
                    p.method as payment_method,
                    p.amount as payment_amount,
                    p.status as payment_status
                FROM course_enrollments e
                LEFT JOIN courses c ON e.course_id = c.id
                LEFT JOIN payment_records p ON e.payment_id = p.id
                WHERE e.user_id = ?
                ORDER BY e.enrolled_at DESC
            ");

            $stmt->execute([$userId]);
            $enrollments = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return [
                'success' => true,
                'data' => $enrollments
            ];

        } catch (Exception $e) {
            $this->logger->log("Get user enrollments error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Failed to retrieve enrollment information']
            ];
        }
    }

    /**
     * Get enrollment status for a specific course
     */
    public function getEnrollmentStatus($userId, $courseId) {
        try {
            $stmt = $this->db->prepare("
                SELECT 
                    e.*,
                    p.status as payment_status,
                    p.amount as payment_amount,
                    p.method as payment_method
                FROM course_enrollments e
                LEFT JOIN payment_records p ON e.payment_id = p.id
                WHERE e.user_id = ? AND e.course_id = ?
                ORDER BY e.enrolled_at DESC
                LIMIT 1
            ");

            $stmt->execute([$userId, $courseId]);
            $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$enrollment) {
                return [
                    'success' => true,
                    'data' => [
                        'isEnrolled' => false,
                        'status' => null
                    ]
                ];
            }

            return [
                'success' => true,
                'data' => [
                    'isEnrolled' => true,
                    'enrollmentId' => $enrollment['id'],
                    'status' => $enrollment['status'],
                    'progress' => $enrollment['progress'],
                    'enrolledAt' => $enrollment['enrolled_at'],
                    'completedAt' => $enrollment['completed_at'],
                    'lastAccessed' => $enrollment['last_accessed'],
                    'paymentStatus' => $enrollment['payment_status'],
                    'paymentAmount' => $enrollment['payment_amount'],
                    'paymentMethod' => $enrollment['payment_method']
                ]
            ];

        } catch (Exception $e) {
            $this->logger->log("Get enrollment status error: " . $e->getMessage(), 'payment', 'error');
            
            return [
                'success' => false,
                'errors' => ['general' => 'Failed to retrieve enrollment status']
            ];
        }
    }
}
?>