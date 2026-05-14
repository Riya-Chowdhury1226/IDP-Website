<?php
require_once __DIR__ . '/../includes/auth.php';

class AuthTest {
    private $auth;
    private $testEmail = 'test@example.com';
    
    public function __construct() {
        $this->auth = new Auth();
    }
    
    public function runAllTests() {
        $this->testRegistration();
        $this->testLogin();
        $this->testPasswordReset();
        $this->testEmailVerification();
        $this->cleanupTestData();
    }
    
    private function testRegistration() {
        echo "\nTesting Registration...\n";
        
        $testData = [
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => $this->testEmail,
            'password' => 'TestPass123',
            'confirm_password' => 'TestPass123',
            'phone' => '+8801712345678'
        ];
        
        $result = $this->auth->register($testData);
        assert($result['success'] === true, "Registration should succeed");
        echo "✓ Registration test passed\n";
    }
    
    private function testLogin() {
        echo "\nTesting Login...\n";
        
        $result = $this->auth->login($this->testEmail, 'TestPass123');
        assert($result['success'] === false, "Login should fail before email verification");
        
        // Manually verify email for testing
        $this->manuallyVerifyEmail();
        
        $result = $this->auth->login($this->testEmail, 'TestPass123');
        assert($result['success'] === true, "Login should succeed after email verification");
        
        echo "✓ Login test passed\n";
    }
    
    private function testPasswordReset() {
        echo "\nTesting Password Reset...\n";
        
        $result = $this->auth->requestPasswordReset($this->testEmail);
        assert($result['success'] === true, "Password reset request should succeed");
        
        // Get token directly from DB for testing
        $token = $this->getResetToken();
        $result = $this->auth->resetPassword($token, 'NewPass123');
        assert($result['success'] === true, "Password reset should succeed");
        
        echo "✓ Password reset test passed\n";
    }
    
    private function testEmailVerification() {
        echo "\nTesting Email Verification...\n";
        
        // Create new verification token
        $token = $this->createVerificationToken();
        $result = $this->auth->verifyEmail($token);
        assert($result['success'] === true, "Email verification should succeed");
        
        echo "✓ Email verification test passed\n";
    }
    
    private function cleanupTestData() {
        echo "\nCleaning up test data...\n";
        $db = Database::getInstance()->getConnection();
        
        $stmt = $db->prepare("DELETE FROM users WHERE email = ?");
        $stmt->execute([$this->testEmail]);
        
        echo "✓ Test data cleanup completed\n";
    }
    
    // Helper methods for testing
    private function manuallyVerifyEmail() {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("UPDATE users SET email_verified = TRUE WHERE email = ?");
        $stmt->execute([$this->testEmail]);
    }
    
    private function getResetToken() {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            SELECT t.token FROM password_reset_tokens t
            JOIN users u ON t.user_id = u.id
            WHERE u.email = ?
            ORDER BY t.created_at DESC
            LIMIT 1
        ");
        $stmt->execute([$this->testEmail]);
        return $stmt->fetchColumn();
    }
    
    private function createVerificationToken() {
        $db = Database::getInstance()->getConnection();
        $token = bin2hex(random_bytes(32));
        
        $stmt = $db->prepare("
            INSERT INTO email_verification_tokens (user_id, token, expires_at)
            SELECT id, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR)
            FROM users
            WHERE email = ?
        ");
        $stmt->execute([$token, $this->testEmail]);
        
        return $token;
    }
}

// Run tests
try {
    echo "Starting Auth Tests...\n";
    $tester = new AuthTest();
    $tester->runAllTests();
    echo "\nAll tests completed successfully!\n";
} catch (Exception $e) {
    echo "\nTest failed: " . $e->getMessage() . "\n";
}