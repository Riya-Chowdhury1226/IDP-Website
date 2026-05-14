<?php
session_start();

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

// Auth Check
$auth = new Auth();
$currentUser = $auth->getCurrentUser();

if (!$currentUser) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

$user_id = $currentUser['id'];
$action = $_POST['action'] ?? '';

try {
    $db = Database::getInstance()->getConnection();

    if ($action === 'enroll') {
        $course_id = $_POST['course_id'] ?? null;
        if (!$course_id) throw new Exception("Course ID is required");

        // Check if already enrolled
        $stmt = $db->prepare("SELECT id FROM course_enrollments WHERE user_id = ? AND course_id = ?");
        $stmt->execute([$user_id, $course_id]);
        if ($stmt->fetch()) {
            throw new Exception("You are already enrolled in this course.");
        }

        // Add enrollment
        $stmt = $db->prepare("INSERT INTO course_enrollments (user_id, course_id, status, progress, enrolled_at) VALUES (?, ?, 'active', 0, NOW())");
        $stmt->execute([$user_id, $course_id]);

        echo json_encode(['status' => 'success', 'message' => 'Successfully enrolled!']);

    } elseif ($action === 'unenroll' || $action === 'remove_enrollment') {
        $enrollment_id = $_POST['enrollment_id'] ?? null;
        $course_id = $_POST['course_id'] ?? null;

        if ($enrollment_id) {
            // Delete by enrollment ID and User ID (security)
            $stmt = $db->prepare("DELETE FROM course_enrollments WHERE id = ? AND user_id = ?");
            $stmt->execute([$enrollment_id, $user_id]);
        } elseif ($course_id) {
            // Delete by Course ID and User ID
            $stmt = $db->prepare("DELETE FROM course_enrollments WHERE user_id = ? AND course_id = ?");
            $stmt->execute([$user_id, $course_id]);
        } else {
             throw new Exception("Enrollment ID or Course ID is required");
        }

        if ($stmt->rowCount() > 0) {
            echo json_encode(['status' => 'success', 'message' => 'Course removed successfully.']);
        } else {
            // It might have already been deleted or didn't exist
             echo json_encode(['status' => 'success', 'message' => 'Course removed successfully.']);
        }

    } elseif ($action === 'add_saved') {
        // Add to Wishlist
        $course_name = Security::sanitize($_POST['course_name'] ?? '');
        $university = Security::sanitize($_POST['university'] ?? '');
        $country = Security::sanitize($_POST['country'] ?? '');
        
        if (empty($course_name) || empty($university)) throw new Exception("Course details required");

        // Check if already saved
        $stmt = $db->prepare("SELECT id FROM user_wishlist WHERE user_id = ? AND course_name = ? AND university = ?");
        $stmt->execute([$user_id, $course_name, $university]);
        
        if (!$stmt->fetch()) {
             $stmt = $db->prepare("INSERT INTO user_wishlist (user_id, course_name, university, country) VALUES (?, ?, ?, ?)");
             $stmt->execute([$user_id, $course_name, $university, $country]);
             
             // Get new count
             $countStmt = $db->prepare("SELECT COUNT(*) FROM user_wishlist WHERE user_id = ?");
             $countStmt->execute([$user_id]);
             $newCount = $countStmt->fetchColumn();

             echo json_encode(['status' => 'success', 'message' => 'Course saved to wishlist', 'count' => $newCount]);
        } else {
             echo json_encode(['status' => 'info', 'message' => 'Already in your wishlist']);
        }

    } elseif ($action === 'remove_saved') {
        $wishlist_id = $_POST['wishlist_id'] ?? null;
        if (!$wishlist_id) throw new Exception("Wishlist ID is required");

        $stmt = $db->prepare("DELETE FROM user_wishlist WHERE id = ? AND user_id = ?");
        $stmt->execute([$wishlist_id, $user_id]);

        // Get new count
        $countStmt = $db->prepare("SELECT COUNT(*) FROM user_wishlist WHERE user_id = ?");
        $countStmt->execute([$user_id]);
        $newCount = $countStmt->fetchColumn();

        echo json_encode(['status' => 'success', 'message' => 'Removed from wishlist', 'count' => $newCount]);

    } else {
        throw new Exception("Invalid action provided");
    }

} catch (Exception $e) {
    error_log("Course Action Error: " . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
