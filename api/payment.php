<?php
// api/payment.php
session_start();

require_once '../includes/auth.php';
require_once '../includes/payment.php';
require_once '../includes/error-handler.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

/**
 * Send JSON response
 * @param array{status: string, data?: mixed, message?: string} $data Response data
 * @param int $statusCode HTTP status code
 * @return never
 */
function send_response($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

// Initialize error handler
/** @var ErrorHandler $logger */
$logger = new ErrorHandler();

try {
    // Check request method
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Parse input data
        $data = json_decode(file_get_contents('php://input'), true);
        if (!$data) {
            // If no JSON, check POST data
            $data = $_POST;
            
            // Handle file uploads if present
            if (!empty($_FILES)) {
                $data['files'] = $_FILES;
            }
        }

        // Authenticate user
        $auth = new Auth();
        $user = $auth->getCurrentUser();

        if (!$user) {
            throw new Exception('User not authenticated', 401);
        }

        // Initialize payment handler
        $payment = new Payment();

        // Extract payment data
        $method = $data['method'] ?? null;
        if (!$method) {
            throw new Exception('Payment method is required');
        }

        // Build payment data
        $paymentData = [
            'user_id' => $user['id'],
            'course_id' => $data['courseId'] ?? null,
            'method' => $method,
            'amount' => $data['amount'] ?? null,
            'payment_info' => []
        ];

        // Add method-specific data
        switch ($method) {
            case 'bkash':
            case 'nagad':
                $paymentData['payment_info'] = [
                    'mobile' => $data[$method . 'Number'] ?? null,
                    'trxId' => $data[$method . 'TrxId'] ?? null
                ];
                $paymentData['transaction_id'] = $data[$method . 'TrxId'] ?? null;
                break;

            case 'card':
                // Only store last 4 digits of card number
                $cardNumber = $data['cardNumber'] ?? '';
                $paymentData['payment_info'] = [
                    'cardLast4' => substr($cardNumber, -4),
                    'expiry' => $data['cardExpiry'] ?? null
                ];
                $paymentData['transaction_id'] = 'CARD_' . time() . '_' . rand(1000, 9999);
                break;

            case 'bank':
                $paymentData['payment_info'] = [
                    'bankTrxId' => $data['bankTrxId'] ?? null
                ];
                $paymentData['transaction_id'] = $data['bankTrxId'] ?? null;
                break;

            default:
                throw new Exception('Invalid payment method');
        }

        // Create payment record
        $result = $payment->createPayment($paymentData);

            /** @var array{success: bool, data?: array{payment_id: string, status: string, message: string}, errors?: array{general: string}} $result */
            /** @var array{success: bool, data?: array{payment_id: string, status: string, message: string}, errors?: array{general: string}} $result */
            if ($result['success']) {
                // Log successful payment
                $logger->log("Payment processed successfully. ID: {$result['data']['payment_id']}, User: {$user['id']}, Method: {$method}", 'payment');
                
                send_response([
                    'status' => 'success',
                    'data' => [
                        'paymentId' => $result['data']['payment_id'],
                        'status' => $result['data']['status'],
                        'message' => $result['data']['message']
                    ]
                ]);
            } else {
                throw new Exception($result['errors']['general'] ?? 'Payment processing failed');
            }        } else if ($_SERVER['REQUEST_METHOD'] === 'GET') {
            // Handle GET requests for payment history or status
            $auth = new Auth();
            $user = $auth->getCurrentUser();        if (!$user) {
            throw new Exception('User not authenticated', 401);
        }

        $payment = new Payment();
        $action = $_GET['action'] ?? '';

        switch ($action) {
            case 'history':
                /** @var array{success: bool, data?: mixed, errors?: array{general: string}} $result */
                $result = $payment->getUserPayments($user['id']);
                if ($result['success']) {
                    send_response(['status' => 'success', 'data' => $result['data']]);
                } else {
                    throw new Exception($result['errors']['general'] ?? 'Failed to retrieve payment history');
                }
                break;

            case 'payment-detail':
                $paymentId = $_GET['paymentId'] ?? null;
                if (!$paymentId) {
                    throw new Exception('Payment ID is required');
                }
                $result = $payment->getPayment($paymentId);
                if ($result['success']) {
                    send_response(['status' => 'success', 'data' => $result['data']]);
                } else {
                    throw new Exception($result['errors']['general'] ?? 'Payment status check failed');
                }
                break;

            case 'enrollments':
                $result = $payment->getUserEnrollments($user['id']);
                if ($result['success']) {
                    send_response(['status' => 'success', 'data' => $result['data']]);
                } else {
                    throw new Exception($result['errors']['general'] ?? 'Failed to retrieve enrollments');
                }
                break;

            case 'enrollment-status':
                $courseId = $_GET['courseId'] ?? null;
                if (!$courseId) {
                    throw new Exception('Course ID is required');
                }
                $result = $payment->getEnrollmentStatus($user['id'], $courseId);
                if ($result['success']) {
                    send_response(['status' => 'success', 'data' => $result['data']]);
                } else {
                    throw new Exception($result['errors']['general'] ?? 'Failed to retrieve enrollment status');
                }
                break;

            default:
                throw new Exception('Invalid action');
        }
    } else {
        throw new Exception('Method not allowed', 405);
    }

} catch (Exception $e) {
    // Log error
    $logger->log("Payment API error: " . $e->getMessage(), 'payment', 'error');
    
    $statusCode = $e->getCode() ?: 400;
    send_response([
        'status' => 'error',
        'message' => $e->getMessage()
    ], $statusCode);
}
?>