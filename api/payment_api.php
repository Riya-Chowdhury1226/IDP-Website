<?php
/**
 * Payment API for Course Purchases
 * Handles mock payment processing for university defense project
 */

// Error handling
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors, log them
ini_set('log_errors', 1);

session_start();

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

// Response handler
function send_response($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

// Tables should be created via database/schema.sql, not at runtime

$auth = new Auth();
$action = $_GET['action'] ?? '';

try {
    switch ($action) {
        case 'process_payment':
            processPayment($auth);
            break;
        
        case 'get_enrollments':
            getEnrollments($auth);
            break;
        
        case 'get_courses':
            getCourses();
            break;
        
        case 'check_enrollment':
            checkEnrollment($auth);
            break;
        
        case 'unenroll':
            unenrollCourse($auth);
            break;
        
        case 'remove_enrollment':
            removeEnrollment($auth);
            break;
        
        default:
            send_response(['status' => 'error', 'message' => 'Invalid action'], 400);
    }
} catch (Exception $e) {
    error_log("Payment API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error. Please try again.'], 500);
}

/**
 * Process a mock payment and enroll user in course
 */
function processPayment($auth) {
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response(['status' => 'error', 'message' => 'Please login to purchase courses'], 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required = ['course_id', 'course_name', 'amount', 'payment_method'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            send_response(['status' => 'error', 'message' => "Missing required field: $field"], 400);
        }
    }
    
    $courseId = intval($input['course_id']);
    $courseName = htmlspecialchars($input['course_name']);
    $university = htmlspecialchars($input['university'] ?? 'Unknown University');
    $country = htmlspecialchars($input['country'] ?? 'Unknown');
    $amount = floatval($input['amount']);
    $paymentMethod = htmlspecialchars($input['payment_method']);
    $paymentDetails = $input['payment_details'] ?? [];
    
    // Validate payment method
    $validMethods = ['bkash', 'nagad', 'card', 'bank'];
    if (!in_array($paymentMethod, $validMethods)) {
        send_response(['status' => 'error', 'message' => 'Invalid payment method'], 400);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Check if user is already enrolled
        $stmt = $db->prepare("SELECT id FROM course_enrollments WHERE user_id = ? AND course_id = ?");
        $stmt->execute([$user['id'], $courseId]);
        if ($stmt->fetch()) {
            send_response(['status' => 'error', 'message' => 'You are already enrolled in this course'], 400);
        }
        
        // Generate transaction ID
        $transactionId = generateTransactionId($paymentMethod);
        
        // Simulate payment processing (mock - always succeeds for demo)
        // Include course details in payment_info for display purposes
        $paymentInfo = json_encode([
            'method' => $paymentMethod,
            'details' => $paymentDetails,
            'course_name' => $courseName,
            'university' => $university,
            'country' => $country,
            'processed_at' => date('Y-m-d H:i:s')
        ]);
        
        $db->beginTransaction();
        
        // Insert payment record
        $stmt = $db->prepare("
            INSERT INTO payment_records (
                user_id, course_id, amount, method, transaction_id, 
                payment_info, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, 'completed', NOW())
        ");
        $stmt->execute([
            $user['id'],
            $courseId,
            $amount,
            $paymentMethod,
            $transactionId,
            $paymentInfo
        ]);
        
        $paymentId = $db->lastInsertId();
        
        // Create enrollment record
        $stmt = $db->prepare("
            INSERT INTO course_enrollments (
                user_id, course_id, payment_id, status, progress, enrolled_at
            ) VALUES (?, ?, ?, 'active', 0, NOW())
        ");
        $stmt->execute([
            $user['id'],
            $courseId,
            $paymentId
        ]);
        
        $enrollmentId = $db->lastInsertId();
        
        // Also add to user_wishlist as a purchased item
        try {
            $stmt = $db->prepare("
                INSERT INTO user_wishlist (user_id, course_name, university, country, notes, created_at)
                VALUES (?, ?, ?, ?, 'Purchased', NOW())
                ON DUPLICATE KEY UPDATE notes = 'Purchased'
            ");
            $stmt->execute([$user['id'], $courseName, $university, $country]);
        } catch (Exception $e) {
            // Ignore if wishlist entry fails
        }
        
        $db->commit();
        
        send_response([
            'status' => 'success',
            'message' => 'Payment successful! You are now enrolled.',
            'data' => [
                'payment_id' => $paymentId,
                'enrollment_id' => $enrollmentId,
                'transaction_id' => $transactionId,
                'course_name' => $courseName,
                'amount_paid' => $amount
            ]
        ]);
        
    } catch (Exception $e) {
        if (isset($db)) {
            $db->rollBack();
        }
        error_log("Payment Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Payment processing failed. Please try again.'], 500);
    }
}

/**
 * Get user's enrolled courses
 */
function getEnrollments($auth) {
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response(['status' => 'error', 'message' => 'Please login to view enrollments'], 401);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        try {
            // TARGET QUERY: Full details with join and status filtering
            $stmt = $db->prepare("
                SELECT 
                    e.id as enrollment_id,
                    e.course_id,
                    e.status as enrollment_status,
                    e.progress,
                    e.enrolled_at,
                    e.last_accessed,
                    p.amount,
                    p.method as payment_method,
                    p.transaction_id,
                    p.created_at as payment_date,
                    p.payment_info,
                    c.name as db_course_name,
                    c.description as db_course_description,
                    c.university as db_university,
                    c.country as db_country
                FROM course_enrollments e
                LEFT JOIN payment_records p ON e.payment_id = p.id
                LEFT JOIN courses c ON e.course_id = c.id
                WHERE e.user_id = ? AND e.status != 'cancelled'
                  AND (p.deleted_at IS NULL OR p.id IS NULL)
                ORDER BY e.enrolled_at DESC
            ");
            $stmt->execute([$user['id']]);
            $enrollments = $stmt->fetchAll(PDO::FETCH_ASSOC);

        } catch (Exception $ex) {
            // FALLBACK QUERY: Simple fetch if the above fails (e.g. missing tables/columns)
            error_log("Main enrollment query failed, using fallback: " . $ex->getMessage());
            
            $stmt = $db->prepare("
                SELECT 
                    e.id as enrollment_id,
                    e.course_id,
                    e.status as enrollment_status,
                    e.progress,
                    e.enrolled_at,
                    e.last_accessed,
                    p.amount,
                    p.method as payment_method,
                    p.transaction_id,
                    p.created_at as payment_date,
                    p.payment_info
                FROM course_enrollments e
                LEFT JOIN payment_records p ON e.payment_id = p.id
                WHERE e.user_id = ?
                ORDER BY e.enrolled_at DESC
            ");
            $stmt->execute([$user['id']]);
            $enrollments = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
        
        // Add course names from payment_info if available, otherwise use DB course data
        foreach ($enrollments as &$enrollment) {
            $courseName = $enrollment['db_course_name'] ?? null;
            $university = $enrollment['db_university'] ?? null;
            
            if (!empty($enrollment['payment_info'])) {
                $paymentInfo = json_decode($enrollment['payment_info'], true);
                if ($paymentInfo && !empty($paymentInfo['course_name'])) {
                    $courseName = $paymentInfo['course_name'];
                    if (!empty($paymentInfo['university'])) $university = $paymentInfo['university'];
                }
            }
            
            // Set course_name
            $enrollment['course_name'] = $courseName ?: ('Course #' . $enrollment['course_id']);
            $enrollment['university'] = $university ?: 'EduBridge University';
            $enrollment['course_description'] = $enrollment['db_course_description'] ?? '';
        }
        
        send_response([
            'status' => 'success',
            'data' => [
                'enrollments' => $enrollments,
                'total_courses' => count($enrollments)
            ]
        ]);
        
    } catch (Exception $e) {
        error_log("Get Enrollments Fatal Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to fetch enrollments'], 500);
    }
}

/**
 * Get available courses from database
 */
function getCourses() {
    try {
        $db = Database::getInstance()->getConnection();
        
        $stmt = $db->prepare("
            SELECT * FROM courses 
            WHERE status = 'active'
            ORDER BY created_at DESC
        ");
        $stmt->execute();
        $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        send_response([
            'status' => 'success',
            'data' => $courses
        ]);
        
    } catch (Exception $e) {
        error_log("Get Courses Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to fetch courses'], 500);
    }
}

/**
 * Check if user is enrolled in a specific course
 */
function checkEnrollment($auth) {
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response([
            'status' => 'success',
            'data' => ['enrolled' => false, 'reason' => 'not_logged_in']
        ]);
    }
    
    $courseId = intval($_GET['course_id'] ?? 0);
    
    if (!$courseId) {
        send_response(['status' => 'error', 'message' => 'Course ID required'], 400);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        $stmt = $db->prepare("
            SELECT e.*, p.transaction_id, p.amount 
            FROM course_enrollments e
            LEFT JOIN payment_records p ON e.payment_id = p.id
            WHERE e.user_id = ? AND e.course_id = ?
        ");
        $stmt->execute([$user['id'], $courseId]);
        $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($enrollment) {
            send_response([
                'status' => 'success',
                'data' => [
                    'enrolled' => true,
                    'enrollment' => $enrollment
                ]
            ]);
        } else {
            send_response([
                'status' => 'success',
                'data' => ['enrolled' => false]
            ]);
        }
        
    } catch (Exception $e) {
        error_log("Check Enrollment Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to check enrollment'], 500);
    }
}

/**
 * Generate a mock transaction ID
 */
function generateTransactionId($method) {
    $prefix = strtoupper(substr($method, 0, 2));
    $timestamp = date('ymdHis');
    $random = strtoupper(substr(md5(uniqid()), 0, 6));
    return $prefix . $timestamp . $random;
}

/**
 * Unenroll from a course (soft delete - changes status to 'cancelled')
 */
function unenrollCourse($auth) {
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response(['status' => 'error', 'message' => 'Please login'], 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $enrollmentId = intval($input['enrollment_id'] ?? 0);
    
    if (!$enrollmentId) {
        send_response(['status' => 'error', 'message' => 'Enrollment ID required'], 400);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Verify ownership and update status
        $stmt = $db->prepare("
            UPDATE course_enrollments 
            SET status = 'cancelled', completed_at = NOW()
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute([$enrollmentId, $user['id']]);
        
        if ($stmt->rowCount() > 0) {
            send_response([
                'status' => 'success',
                'message' => 'Successfully unenrolled from course'
            ]);
        } else {
            send_response(['status' => 'error', 'message' => 'Enrollment not found'], 404);
        }
        
    } catch (Exception $e) {
        error_log("Unenroll Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to unenroll'], 500);
    }
}

/**
 * Remove enrollment (soft delete - marks as cancelled and sets deleted_at on payment)
 */
function removeEnrollment($auth) {
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response(['status' => 'error', 'message' => 'Please login'], 401);
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $enrollmentId = intval($input['enrollment_id'] ?? 0);
    
    if (!$enrollmentId) {
        send_response(['status' => 'error', 'message' => 'Enrollment ID required'], 400);
    }
    
    try {
        $db = Database::getInstance()->getConnection();
        
        // Verify ownership
        $stmt = $db->prepare("SELECT payment_id FROM course_enrollments WHERE id = ? AND user_id = ?");
        $stmt->execute([$enrollmentId, $user['id']]);
        $enrollment = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$enrollment) {
            send_response(['status' => 'error', 'message' => 'Enrollment not found'], 404);
        }
        
        $db->beginTransaction();
        
        // Soft-delete: set enrollment status to cancelled
        $stmt = $db->prepare("UPDATE course_enrollments SET status = 'cancelled', completed_at = NOW() WHERE id = ? AND user_id = ?");
        $stmt->execute([$enrollmentId, $user['id']]);
        
        // Soft-delete: mark payment record as deleted (keep for audit)
        if ($enrollment['payment_id']) {
            $stmt = $db->prepare("UPDATE payment_records SET deleted_at = NOW() WHERE id = ? AND user_id = ?");
            $stmt->execute([$enrollment['payment_id'], $user['id']]);
        }
        
        $db->commit();
        
        send_response([
            'status' => 'success',
            'message' => 'Enrollment removed successfully'
        ]);
        
    } catch (Exception $e) {
        if (isset($db)) {
            $db->rollBack();
        }
        error_log("Remove Enrollment Error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to remove enrollment'], 500);
    }
}
?>
