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

$db = Database::getInstance()->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM applications WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    $applications = $stmt->fetchAll();
    send_response(['status' => 'success', 'data' => $applications]);
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    // Sanitize user inputs to prevent XSS
    $university = Security::sanitize($data['university'] ?? '');
    $course = Security::sanitize($data['course'] ?? '');
    $country = Security::sanitize($data['country'] ?? '');
    $status = Security::sanitize($data['status'] ?? 'pending');

    $application_deadline = !empty($data['application_deadline']) ? $data['application_deadline'] : null;
    $tuition_fee = !empty($data['tuition_fee']) ? floatval($data['tuition_fee']) : null;
    $notes = Security::sanitize($data['notes'] ?? '');

    $stmt = $db->prepare("INSERT INTO applications (user_id, university, course, country, status, application_deadline, tuition_fee, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->execute([$user['id'], $university, $course, $country, $status, $application_deadline, $tuition_fee, $notes]);

    send_response(['status' => 'success', 'message' => 'Application created successfully'], 201);
} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'] ?? null;

    if (!$id) {
        send_response(['status' => 'error', 'message' => 'Application ID not provided'], 400);
    }

    // Sanitize user inputs to prevent XSS
    $university = Security::sanitize($data['university'] ?? '');
    $course = Security::sanitize($data['course'] ?? '');
    $country = Security::sanitize($data['country'] ?? '');
    $status = Security::sanitize($data['status'] ?? 'pending');

    $application_deadline = !empty($data['application_deadline']) ? $data['application_deadline'] : null;
    $tuition_fee = !empty($data['tuition_fee']) ? floatval($data['tuition_fee']) : null;
    $notes = Security::sanitize($data['notes'] ?? '');

    $stmt = $db->prepare("UPDATE applications SET university = ?, course = ?, country = ?, status = ?, application_deadline = ?, tuition_fee = ?, notes = ? WHERE id = ? AND user_id = ?");
    $stmt->execute([$university, $course, $country, $status, $application_deadline, $tuition_fee, $notes, $id, $user['id']]);

    send_response(['status' => 'success', 'message' => 'Application updated successfully']);
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;

    if (!$id) {
        send_response(['status' => 'error', 'message' => 'Application ID not provided'], 400);
    }

    $stmt = $db->prepare("DELETE FROM applications WHERE id = ? AND user_id = ?");
    $stmt->execute([$id, $user['id']]);

    send_response(['status' => 'success', 'message' => 'Application deleted successfully']);
} else {
    send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
}
?>