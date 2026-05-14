<?php
// Include core dependencies
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/error-handler.php';
require_once __DIR__ . '/email_service.php';
require_once __DIR__ . '/security.php';

/**
 * User Authentication and Management Class
 */
class Auth {
    private $db;
    private $emailService;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->emailService = new EmailService();
    }
    
    /**
     * Register a new user
     */
    public function register($data) {
        // Validate input
        $validation = $this->validateRegistration($data);
        if (!$validation['valid']) {
            return ['success' => false, 'errors' => $validation['errors']];
        }
        
        // Check if email already exists
        if ($this->emailExists($data['email'])) {
            return ['success' => false, 'errors' => ['email' => 'Email already registered']];
        }
        
        try {
            // Hash password
            $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
            
            // Insert user with email automatically verified
            $stmt = $this->db->prepare("
                INSERT INTO users (first_name, last_name, email, password_hash, phone, 
                                 date_of_birth, gender, nationality) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $data['first_name'],
                $data['last_name'],
                $data['email'],
                $hashedPassword,
                $data['phone'] ?? null,
                $data['date_of_birth'] ?? null,
                $data['gender'] ?? null,
                $data['nationality'] ?? null
            ]);
            
            $userId = $this->db->lastInsertId();
            
            // Generate verification token (optional - don't fail registration if this fails)
            try {
                $token = bin2hex(random_bytes(32));
                $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
                
                $stmt = $this->db->prepare("
                    INSERT INTO email_verification_tokens (user_id, token, expires_at) 
                    VALUES (?, ?, ?)
                ");
                $stmt->execute([$userId, $token, $expiresAt]);
                
                // Send verification email (optional)
                $this->emailService->sendVerificationEmail($data['email'], $token);
            } catch (Exception $emailError) {
                // Log but don't fail registration
                error_log("Email verification setup failed: " . $emailError->getMessage());
            }
            
            // Log activity (optional - don't fail registration if this fails)
            try {
                $this->logActivity($userId, 'user_registered');
            } catch (Exception $logError) {
                error_log("Activity logging failed: " . $logError->getMessage());
            }
            
            return [
                'success' => true, 
                'message' => 'Registration successful! You can now login.',
                'user_id' => $userId
            ];
            
        } catch (Exception $e) {
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'errors' => ['general' => 'Registration failed. Please try again.']];
        }
    }
    
    /**
     * Login user
     */
    public function login($email, $password, $rememberMe = false) {
        // Validate input
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'errors' => ['email' => 'Invalid email format']];
        }
        
        if (empty($password)) {
            return ['success' => false, 'errors' => ['password' => 'Password is required']];
        }
        
        try {
            // Get user
            $stmt = $this->db->prepare("SELECT * FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            
            if (!$user || !password_verify($password, $user['password_hash'])) {
                return ['success' => false, 'errors' => ['general' => 'Invalid email or password']];
            }

            // Email verification check disabled per user request
            // if (!$user['email_verified']) {
            //     return ['success' => false, 'errors' => ['general' => 'Please verify your email before logging in.']];
            // }
            
            // Create session
            $sessionToken = $this->createSession($user['id'], $rememberMe);
            
            // Clean up expired sessions (garbage collection - 1% chance per login)
            if (mt_rand(1, 100) === 1) {
                Database::getInstance()->cleanExpiredSessions();
            }
            
            // Log activity
            $this->logActivity($user['id'], 'user_login');
            
            // Set session cookie
            $cookieOptions = [
                'expires' => $rememberMe ? time() + (30 * 24 * 60 * 60) : 0, // 30 days or session
                'path' => '/',
                'domain' => '',
                'secure' => isset($_SERVER['HTTPS']),
                'httponly' => true,
                'samesite' => 'Lax'
            ];
            
            setcookie('session_token', $sessionToken, $cookieOptions);
            
            return [
                'success' => true, 
                'message' => 'Login successful',
                'user' => [
                    'id' => $user['id'],
                    'first_name' => $user['first_name'],
                    'last_name' => $user['last_name'],
                    'email' => $user['email']
                ]
            ];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Login failed. Please try again.']];
        }
    }
    
    /**
     * Get current user from session
     */
    public function getCurrentUser() {
        $sessionToken = $_COOKIE['session_token'] ?? null;
        
        if (!$sessionToken) {
            return null;
        }
        
        try {
            $stmt = $this->db->prepare("
                SELECT u.* FROM users u 
                JOIN user_sessions s ON u.id = s.user_id 
                WHERE s.session_token = ? AND s.expires_at > NOW()
            ");
            $stmt->execute([$sessionToken]);
            $user = $stmt->fetch();
            
            if ($user) {
                // Remove sensitive data
                unset($user['password_hash']);
                return $user;
            }
            
            return null;
        } catch (Exception $e) {
            return null;
        }
    }
    
    /**
     * Logout user
     */
    public function logout() {
        $sessionToken = $_COOKIE['session_token'] ?? null;
        
        if ($sessionToken) {
            try {
                // Delete session from database
                $stmt = $this->db->prepare("DELETE FROM user_sessions WHERE session_token = ?");
                $stmt->execute([$sessionToken]);
                
                // Clear the session token cookie with proper security settings
                setcookie('session_token', '', [
                    'expires' => time() - 3600,
                    'path' => '/',
                    'domain' => '',
                    'secure' => false, // Set to true if using HTTPS
                    'httponly' => true,
                    'samesite' => 'Lax'
                ]);
                
                // Also clear any other potential auth cookies
                setcookie('user_id', '', time() - 3600, '/');
                setcookie('user_data', '', time() - 3600, '/');
                
            } catch (Exception $e) {
                error_log("Logout error: " . $e->getMessage());
                // Continue with logout even if DB operation fails
            }
        }
        
        // Destroy PHP session if it exists
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_unset();
            session_destroy();
        }
        
        return ['success' => true, 'message' => 'Logged out successfully'];
    }
    
    /**
     * Request password reset
     */
    public function requestPasswordReset($email) {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'errors' => ['email' => 'Invalid email format']];
        }
        
        try {
            // Check if user exists
            $stmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            
            if (!$user) {
                // Don't reveal that email doesn't exist
                return ['success' => true, 'message' => 'If the email exists, a reset link has been sent.'];
            }
            
            // Generate reset token
            $token = bin2hex(random_bytes(32));
            $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
            
            // Store token in the database
            $stmt = $this->db->prepare("
                INSERT INTO password_reset_tokens (user_id, token, expires_at) 
                VALUES (?, ?, ?)
            ");
            $stmt->execute([$user['id'], $token, $expiresAt]);
            
            // Send reset email
            $this->emailService->sendPasswordResetEmail($email, $token);
            
            return ['success' => true, 'message' => 'Password reset link sent to your email.'];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Failed to process request.']];
        }
    }
    
    /**
     * Reset password with token
     */
    public function resetPassword($token, $newPassword, $confirmPassword = null) {
        if (strlen($newPassword) < 8) {
            return ['success' => false, 'errors' => ['password' => 'Password must be at least 8 characters']];
        }
        
        if ($confirmPassword !== null && $newPassword !== $confirmPassword) {
            return ['success' => false, 'errors' => ['confirm_password' => 'Passwords do not match']];
        }
        
        try {
            // Verify token
            $stmt = $this->db->prepare("
                SELECT user_id FROM password_reset_tokens 
                WHERE token = ? AND expires_at > NOW()
            ");
            $stmt->execute([$token]);
            $tokenData = $stmt->fetch();
            
            if (!$tokenData) {
                return ['success' => false, 'errors' => ['general' => 'Invalid or expired reset token']];
            }
            
            // Update password
            $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
            $stmt = $this->db->prepare("
                UPDATE users 
                SET password_hash = ? 
                WHERE id = ?
            ");
            $stmt->execute([$hashedPassword, $tokenData['user_id']]);
            
            // Delete the token
            $stmt = $this->db->prepare("DELETE FROM password_reset_tokens WHERE token = ?");
            $stmt->execute([$token]);
            
            // Log activity
            $this->logActivity($tokenData['user_id'], 'password_reset');
            
            return ['success' => true, 'message' => 'Password reset successfully.'];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Failed to reset password.']];
        }
    }
    
    /**
     * Verify email with token
     */
    public function verifyEmail($token) {
        try {
            $stmt = $this->db->prepare("
                SELECT user_id FROM email_verification_tokens 
                WHERE token = ? AND expires_at > NOW()
            ");
            $stmt->execute([$token]);
            $tokenData = $stmt->fetch();
            
            if (!$tokenData) {
                return ['success' => false, 'errors' => ['general' => 'Invalid or expired verification token.']];
            }
            
            $stmt = $this->db->prepare("
                UPDATE users 
                SET email_verified = TRUE 
                WHERE id = ?
            ");
            $stmt->execute([$tokenData['user_id']]);
            $updateCount = $stmt->rowCount();
            
            // Delete the used token
            $stmt = $this->db->prepare("DELETE FROM email_verification_tokens WHERE token = ?");
            $stmt->execute([$token]);
            
            if ($updateCount > 0) {
                return ['success' => true, 'message' => 'Email verified successfully.'];
            } else {
                return ['success' => false, 'errors' => ['general' => 'Verification update failed.']];
            }
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Verification failed.']];
        }
    }
    
    /**
     * Private helper methods
     */
    private function validateRegistration($data) {
        $errors = [];
        
        if (empty($data['first_name']) || strlen($data['first_name']) < 2) {
            $errors['first_name'] = 'First name must be at least 2 characters';
        }
        
        if (empty($data['last_name']) || strlen($data['last_name']) < 2) {
            $errors['last_name'] = 'Last name must be at least 2 characters';
        }
        
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Invalid email format';
        }
        
        if (strlen($data['password']) < 8) {
            $errors['password'] = 'Password must be at least 8 characters';
        }
        
        if (!preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/', $data['password'])) {
            $errors['password'] = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }
        
        if ($data['password'] !== $data['confirm_password']) {
            $errors['confirm_password'] = 'Passwords do not match';
        }
        
        if (!empty($data['phone'])) {
            // Remove any spaces, dashes, or formatting
            $cleanPhone = preg_replace('/[\s\-\(\)]/', '', $data['phone']);
            
            // Check for valid Bangladeshi phone formats:
            // 01XXXXXXXXX (11 digits starting with 01)
            // +88001XXXXXXXXX (with country code)
            // 88001XXXXXXXXX (without + but with country code)
            if (!preg_match('/^(\+?880)?01[3-9]\d{8}$/', $cleanPhone)) {
                $errors['phone'] = 'Invalid phone number format';
            }
        }
        
        return ['valid' => empty($errors), 'errors' => $errors];
    }
    
    private function emailExists($email) {
        $stmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        return $stmt->fetch() !== false;
    }
    
    private function createSession($userId, $rememberMe = false) {
        $sessionToken = bin2hex(random_bytes(32));
        $expiresAt = $rememberMe ? 
            date('Y-m-d H:i:s', time() + (30 * 24 * 60 * 60)) : // 30 days
            date('Y-m-d H:i:s', time() + (24 * 60 * 60)); // 24 hours
        
        $stmt = $this->db->prepare("
            INSERT INTO user_sessions (user_id, session_token, expires_at) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$userId, $sessionToken, $expiresAt]);
        
        return $sessionToken;
    }
    
    /**
     * Log user activity. Public so FormHandler can reuse it (DRY).
     */
    public function logActivity($userId, $action, $details = null) {
        try {
            $stmt = $this->db->prepare("
                INSERT INTO activity_logs (user_id, action, details, ip_address, user_agent) 
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $userId,
                $action,
                $details ? json_encode($details) : null,
                $_SERVER['REMOTE_ADDR'] ?? null,
                $_SERVER['HTTP_USER_AGENT'] ?? null
            ]);
        } catch (Exception $e) {
            // Log activity failure silently
        }
    }
}

/**
 * Form Handler Class
 */
class FormHandler {
    private $db;
    private $auth;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->auth = new Auth();
    }
    
    /**
     * Handle consultation request form
     */
    public function handleConsultationRequest($data) {
        // Validate required fields
        $validation = $this->validateConsultationData($data);
        if (!$validation['valid']) {
            return ['success' => false, 'errors' => $validation['errors']];
        }
        
        try {
            $user = $this->auth->getCurrentUser();
            $userId = $user ? $user['id'] : null;
            
            $stmt = $this->db->prepare("
                INSERT INTO consultation_requests 
                (user_id, name, email, phone, destination, preferred_course, study_level, 
                 budget_range, preferred_intake, message) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $userId,
                $data['name'],
                $data['email'],
                $data['phone'],
                $data['destination'],
                $data['preferred_course'] ?? null,
                $data['study_level'] ?? null,
                $data['budget_range'] ?? null,
                $data['preferred_intake'] ?? null,
                $data['message'] ?? null
            ]);
            
            $requestId = $this->db->lastInsertId();
            
            // Log activity if user is logged in
            if ($userId) {
                $this->auth->logActivity($userId, 'consultation_requested', ['request_id' => $requestId]);
            }
            
            return [
                'success' => true,
                'message' => 'Consultation request submitted successfully! We will contact you within 24 hours.',
                'request_id' => $requestId
            ];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Failed to submit request. Please try again.']];
        }
    }
    
    /**
     * Handle course inquiry form
     */
    public function handleCourseInquiry($data) {
        $validation = $this->validateCourseInquiry($data);
        if (!$validation['valid']) {
            return ['success' => false, 'errors' => $validation['errors']];
        }
        
        try {
            $user = $this->auth->getCurrentUser();
            $userId = $user ? $user['id'] : null;
            
            $stmt = $this->db->prepare("
                INSERT INTO course_inquiries 
                (user_id, name, email, phone, course_name, university, country, 
                 study_level, preferred_intake, message) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $userId,
                $data['name'],
                $data['email'],
                $data['phone'] ?? null,
                $data['course_name'],
                $data['university'] ?? null,
                $data['country'],
                $data['study_level'],
                $data['preferred_intake'] ?? null,
                $data['message'] ?? null
            ]);
            
            return [
                'success' => true,
                'message' => 'Course inquiry submitted successfully!'
            ];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Failed to submit inquiry.']];
        }
    }
    
    /**
     * Handle contact form
     */
    public function handleContactForm($data) {
        $validation = $this->validateContactForm($data);
        if (!$validation['valid']) {
            return ['success' => false, 'errors' => $validation['errors']];
        }
        
        try {
            $user = $this->auth->getCurrentUser();
            $userId = $user ? $user['id'] : null;
            
            $stmt = $this->db->prepare("
                INSERT INTO contact_submissions 
                (user_id, name, email, phone, subject, message) 
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $userId,
                $data['name'],
                $data['email'],
                $data['phone'] ?? null,
                $data['subject'],
                $data['message']
            ]);
            
            return [
                'success' => true,
                'message' => 'Message sent successfully! We will get back to you soon.'
            ];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Failed to send message.']];
        }
    }
    
    /**
     * Handle newsletter subscription
     */
    public function handleNewsletterSubscription($email, $name = null) {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'errors' => ['email' => 'Invalid email format']];
        }
        
        try {
            $stmt = $this->db->prepare("
                INSERT INTO newsletter_subscribers (email, name) 
                VALUES (?, ?) 
                ON DUPLICATE KEY UPDATE 
                name = COALESCE(VALUES(name), name),
                is_active = TRUE,
                subscribed_at = CURRENT_TIMESTAMP
            ");
            
            $stmt->execute([$email, $name]);
            
            return [
                'success' => true,
                'message' => 'Successfully subscribed to newsletter!'
            ];
            
        } catch (Exception $e) {
            return ['success' => false, 'errors' => ['general' => 'Subscription failed.']];
        }
    }
    
    /**
     * Validation methods
     */
    private function validateConsultationData($data) {
        $errors = [];
        
        if (empty($data['name']) || strlen($data['name']) < 2) {
            $errors['name'] = 'Name must be at least 2 characters';
        }
        
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Invalid email format';
        }
        
        if (empty($data['phone']) || !preg_match('/^[\+]?[1-9][\d]{0,15}$/', $data['phone'])) {
            $errors['phone'] = 'Valid phone number is required';
        }
        
        if (empty($data['destination'])) {
            $errors['destination'] = 'Destination is required';
        }
        
        return ['valid' => empty($errors), 'errors' => $errors];
    }
    
    private function validateCourseInquiry($data) {
        $errors = [];
        
        if (empty($data['name'])) {
            $errors['name'] = 'Name is required';
        }
        
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Invalid email format';
        }
        
        if (empty($data['course_name'])) {
            $errors['course_name'] = 'Course name is required';
        }
        
        if (empty($data['country'])) {
            $errors['country'] = 'Country is required';
        }
        
        if (empty($data['study_level'])) {
            $errors['study_level'] = 'Study level is required';
        }
        
        return ['valid' => empty($errors), 'errors' => $errors];
    }
    
    private function validateContactForm($data) {
        $errors = [];
        
        if (empty($data['name'])) {
            $errors['name'] = 'Name is required';
        }
        
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Invalid email format';
        }
        
        if (empty($data['subject'])) {
            $errors['subject'] = 'Subject is required';
        }
        
        if (empty($data['message']) || strlen($data['message']) < 10) {
            $errors['message'] = 'Message must be at least 10 characters';
        }
        
        return ['valid' => empty($errors), 'errors' => $errors];
    }
    
}
?>