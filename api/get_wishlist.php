<?php
session_start();

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();
// Database is included via auth.php

$auth = new Auth();
$user = $auth->getCurrentUser();

if (!$user) {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get ALL saved courses, newest first
    $stmt = $db->prepare("SELECT id, course_name, university, country, created_at FROM user_wishlist WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$user['id']]);
    $savedCourses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['status' => 'success', 'data' => $savedCourses, 'count' => count($savedCourses)]);

} catch (Exception $e) {
    error_log("Wishlist API Error: " . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => 'Server error']);
}
?>
