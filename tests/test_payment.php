<?php
require_once __DIR__ . '/../includes/auth.php';

class PaymentTest {
    private $testUserId;
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->setupTestUser();
    }
    
    public function runAllTests() {
        $this->testCreatePayment();
        $this->testUpdatePaymentStatus();
        $this->testGetPaymentHistory();
        $this->cleanupTestData();
    }
    
    private function testCreatePayment() {
        echo "\nTesting Payment Creation...\n";
        
        $paymentData = [
            'user_id' => $this->testUserId,
            'course_id' => 1,
            'course_name' => 'Test Course',
            'method' => 'bkash',
            'amount' => 1000.00,
            'transaction_id' => 'TEST' . time()
        ];
        
        $stmt = $this->db->prepare("
            INSERT INTO payments (user_id, course_id, course_name, method, amount, transaction_id, payment_status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
        ");
        
        $result = $stmt->execute([
            $paymentData['user_id'],
            $paymentData['course_id'],
            $paymentData['course_name'],
            $paymentData['method'],
            $paymentData['amount'],
            $paymentData['transaction_id']
        ]);
        
        assert($result === true, "Payment creation should succeed");
        echo "✓ Payment creation test passed\n";
    }
    
    private function testUpdatePaymentStatus() {
        echo "\nTesting Payment Status Update...\n";
        
        $stmt = $this->db->prepare("
            UPDATE payments 
            SET payment_status = 'success'
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        ");
        
        $result = $stmt->execute([$this->testUserId]);
        assert($result === true, "Payment status update should succeed");
        
        // Verify status
        $stmt = $this->db->prepare("
            SELECT payment_status
            FROM payments
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        ");
        $stmt->execute([$this->testUserId]);
        $status = $stmt->fetchColumn();
        
        assert($status === 'success', "Payment status should be updated to success");
        echo "✓ Payment status update test passed\n";
    }
    
    private function testGetPaymentHistory() {
        echo "\nTesting Payment History Retrieval...\n";
        
        $stmt = $this->db->prepare("
            SELECT * FROM payments
            WHERE user_id = ?
            ORDER BY created_at DESC
        ");
        $stmt->execute([$this->testUserId]);
        $payments = $stmt->fetchAll();
        
        assert(count($payments) > 0, "Should retrieve payment history");
        echo "✓ Payment history retrieval test passed\n";
    }
    
    private function setupTestUser() {
        // Create test user if not exists
        $stmt = $this->db->prepare("
            INSERT INTO users (first_name, last_name, email, password_hash, email_verified)
            VALUES ('Test', 'Payment', 'test.payment@example.com', 'test_hash', TRUE)
            ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)
        ");
        $stmt->execute();
        $this->testUserId = $this->db->lastInsertId();
    }
    
    private function cleanupTestData() {
        echo "\nCleaning up test data...\n";
        
        // Delete test payments
        $stmt = $this->db->prepare("DELETE FROM payments WHERE user_id = ?");
        $stmt->execute([$this->testUserId]);
        
        // Delete test user
        $stmt = $this->db->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$this->testUserId]);
        
        echo "✓ Test data cleanup completed\n";
    }
}

// Run tests
try {
    echo "Starting Payment Tests...\n";
    $tester = new PaymentTest();
    $tester->runAllTests();
    echo "\nAll tests completed successfully!\n";
} catch (Exception $e) {
    echo "\nTest failed: " . $e->getMessage() . "\n";
}