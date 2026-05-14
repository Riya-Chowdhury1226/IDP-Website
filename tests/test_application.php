<?php
require_once __DIR__ . '/../includes/auth.php';

class ApplicationTest {
    private $testUserId;
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->setupTestUser();
    }
    
    public function runAllTests() {
        $this->testCreateApplication();
        $this->testUpdateApplication();
        $this->testListApplications();
        $this->testDeleteApplication();
        $this->cleanupTestData();
    }
    
    private function testCreateApplication() {
        echo "\nTesting Application Creation...\n";
        
        $appData = [
            'user_id' => $this->testUserId,
            'university' => 'Test University',
            'course' => 'Test Course',
            'country' => 'Test Country',
            'application_deadline' => date('Y-m-d', strtotime('+30 days')),
            'tuition_fee' => 5000.00
        ];
        
        $stmt = $this->db->prepare("
            INSERT INTO applications (
                user_id, university, course, country, 
                application_deadline, tuition_fee, status
            ) VALUES (?, ?, ?, ?, ?, ?, 'draft')
        ");
        
        $result = $stmt->execute([
            $appData['user_id'],
            $appData['university'],
            $appData['course'],
            $appData['country'],
            $appData['application_deadline'],
            $appData['tuition_fee']
        ]);
        
        assert($result === true, "Application creation should succeed");
        echo "✓ Application creation test passed\n";
    }
    
    private function testUpdateApplication() {
        echo "\nTesting Application Update...\n";
        
        $stmt = $this->db->prepare("
            UPDATE applications 
            SET status = 'submitted', 
                submission_date = CURRENT_DATE,
                notes = 'Test update'
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        ");
        
        $result = $stmt->execute([$this->testUserId]);
        assert($result === true, "Application update should succeed");
        
        // Verify update
        $stmt = $this->db->prepare("
            SELECT status, notes
            FROM applications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        ");
        $stmt->execute([$this->testUserId]);
        $app = $stmt->fetch();
        
        assert($app['status'] === 'submitted', "Application status should be updated");
        assert($app['notes'] === 'Test update', "Application notes should be updated");
        echo "✓ Application update test passed\n";
    }
    
    private function testListApplications() {
        echo "\nTesting Application Listing...\n";
        
        $stmt = $this->db->prepare("
            SELECT * FROM applications
            WHERE user_id = ?
            ORDER BY created_at DESC
        ");
        $stmt->execute([$this->testUserId]);
        $applications = $stmt->fetchAll();
        
        assert(count($applications) > 0, "Should retrieve applications");
        echo "✓ Application listing test passed\n";
    }
    
    private function testDeleteApplication() {
        echo "\nTesting Application Deletion...\n";
        
        $stmt = $this->db->prepare("
            DELETE FROM applications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 1
        ");
        
        $result = $stmt->execute([$this->testUserId]);
        assert($result === true, "Application deletion should succeed");
        echo "✓ Application deletion test passed\n";
    }
    
    private function setupTestUser() {
        // Create test user if not exists
        $stmt = $this->db->prepare("
            INSERT INTO users (first_name, last_name, email, password_hash, email_verified)
            VALUES ('Test', 'Application', 'test.application@example.com', 'test_hash', TRUE)
            ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)
        ");
        $stmt->execute();
        $this->testUserId = $this->db->lastInsertId();
    }
    
    private function cleanupTestData() {
        echo "\nCleaning up test data...\n";
        
        // Delete test applications
        $stmt = $this->db->prepare("DELETE FROM applications WHERE user_id = ?");
        $stmt->execute([$this->testUserId]);
        
        // Delete test user
        $stmt = $this->db->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$this->testUserId]);
        
        echo "✓ Test data cleanup completed\n";
    }
}

// Run tests
try {
    echo "Starting Application Tests...\n";
    $tester = new ApplicationTest();
    $tester->runAllTests();
    echo "\nAll tests completed successfully!\n";
} catch (Exception $e) {
    echo "\nTest failed: " . $e->getMessage() . "\n";
}