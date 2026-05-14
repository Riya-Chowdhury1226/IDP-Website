<?php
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

$auth = new Auth();
$user = $auth->getCurrentUser();

if (!$user) {
    send_response(['status' => 'error', 'message' => 'User not authenticated'], 401);
}

try {
    $db = Database::getInstance()->getConnection();

    // Get application count
    $applicationsCount = 0;
    try {
        $stmt = $db->prepare("SELECT COUNT(*) FROM applications WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        $applicationsCount = $stmt->fetchColumn();
    } catch (Exception $e) {
        // Table might not exist yet
    }

    // Get enrolled courses count
    $enrolledCoursesCount = 0;
    try {
        $stmt = $db->prepare("SELECT COUNT(*) FROM course_enrollments WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        $enrolledCoursesCount = $stmt->fetchColumn();
    } catch (Exception $e) {
        // Table might not exist yet
    }

    // Calculate profile completion
    $completed = 0;
    $fields = ['first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'nationality'];
    foreach ($fields as $field) {
        if (!empty($user[$field])) {
            $completed++;
        }
    }
    $profileCompletion = round(($completed / count($fields)) * 100);

    $data = [
        'applicationsCount' => $applicationsCount,
        'enrolledCoursesCount' => $enrolledCoursesCount,
        'profileCompletion' => $profileCompletion,
        'user' => [
            'first_name' => $user['first_name'],
            'last_name' => $user['last_name'],
            'email' => $user['email']
        ]
    ];

    send_response(['status' => 'success', 'data' => $data]);
    
} catch (Exception $e) {
    error_log("Dashboard API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error'], 500);
}
?>