<?php
session_start();

// Error handling
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

require_once '../includes/auth.php';
require_once '../includes/security.php';

// Set proper headers
header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

// Response handler
function send_response($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

try {
    $auth = new Auth();
    $formHandler = new FormHandler();
    
    $endpoint = $_GET['action'] ?? $_POST['action'] ?? null;
    if (!$endpoint) {
        $json_input = json_decode(file_get_contents('php://input'), true);
        $endpoint = $json_input['action'] ?? null;
    }
    
    switch($endpoint) {
        case 'register':
            handleRegister($auth);
            break;
        case 'login':
            handleLogin($auth);
            break;
        case 'logout':
            handleLogout();
            break;
        case 'current_user':
            handleCurrentUser($auth);
            break;
        case 'forgot_password':
            handleForgotPassword($auth);
            break;
        case 'reset_password':
            handleResetPassword($auth);
            break;
        case 'verify_email':
            handleVerifyEmail($auth);
            break;
        case 'consultation':
            handleConsultationRequest($formHandler);
            break;
        case 'course_inquiry':
            handleCourseInquiry($formHandler);
            break;
        case 'contact':
            handleContactForm($formHandler);
            break;
        case 'newsletter':
            handleNewsletterSubscription($formHandler);
            break;
        default:
            send_response(['status' => 'error', 'message' => 'Endpoint not found: ' . $endpoint], 404);
    }
    
} catch (Exception $e) {
    send_response(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()], 500);
}

function handleRegister($auth) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    // Rate limiting: max 5 registrations per IP per hour
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!Security::rateLimit('register_' . $ip, 5, 3600)) {
        send_response(['status' => 'error', 'message' => 'Too many registration attempts. Please try again later.'], 429);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $data = [
        'first_name' => trim($input['first_name'] ?? ''),
        'last_name' => trim($input['last_name'] ?? ''),
        'email' => trim(strtolower($input['email'] ?? '')),
        'password' => $input['password'] ?? '',
        'confirm_password' => $input['confirm_password'] ?? '',
        'phone' => trim($input['phone'] ?? ''),
        'date_of_birth' => $input['date_of_birth'] ?? null,
        'gender' => $input['gender'] ?? null,
        'nationality' => trim($input['nationality'] ?? '')
    ];
    
    $result = $auth->register($data);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result], 201);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleLogin($auth) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    // Rate limiting: max 10 login attempts per IP per 15 minutes
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    if (!Security::rateLimit('login_' . $ip, 10, 900)) {
        send_response(['status' => 'error', 'message' => 'Too many login attempts. Please try again later.'], 429);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $email = trim(strtolower($input['email'] ?? ''));
    $password = $input['password'] ?? '';
    $rememberMe = $input['remember_me'] ?? false;
    
    $result = $auth->login($email, $password, $rememberMe);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result]);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 401);
    }
}

function handleLogout() {
    try {
        $auth = new Auth();
        $result = $auth->logout();
        
        if (session_status() == PHP_SESSION_ACTIVE) {
            session_destroy();
        }
        
        // Clear the auth session token cookie (matches what login sets)
        setcookie('session_token', '', time() - 3600, '/', '', false, true);
        
        send_response(['status' => 'success', 'data' => $result]);
    } catch (Exception $e) {
        send_response(['status' => 'error', 'message' => 'Logout failed: ' . $e->getMessage()], 500);
    }
}

function handleCurrentUser($auth) {
    $user = $auth->getCurrentUser();
    
    if ($user) {
        send_response(['status' => 'success', 'data' => ['user' => $user]]);
    } else {
        // Return 200 instead of 401 to prevent red errors in browser console for guests
        send_response(['status' => 'error', 'message' => 'Not authenticated', 'data' => ['user' => null]], 200);
    }
}

function handleForgotPassword($auth) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $email = trim(strtolower($input['email'] ?? ''));
    
    $result = $auth->requestPasswordReset($email);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result]);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleResetPassword($auth) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $token = $input['token'] ?? '';
    $password = $input['password'] ?? '';
    
    $result = $auth->resetPassword($token, $password);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result]);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleVerifyEmail($auth) {
    $token = $_GET['token'] ?? '';
    
    $result = $auth->verifyEmail($token);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result]);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleConsultationRequest($formHandler) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $result = $formHandler->handleConsultationRequest($input);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result], 201);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleCourseInquiry($formHandler) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $result = $formHandler->handleCourseInquiry($input);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result], 201);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleContactForm($formHandler) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $result = $formHandler->handleContactForm($input);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result], 201);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}

function handleNewsletterSubscription($formHandler) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_response(['status' => 'error', 'message' => 'Method not allowed'], 405);
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $email = trim(strtolower($input['email'] ?? ''));
    $name = trim($input['name'] ?? '');
    
    $result = $formHandler->handleNewsletterSubscription($email, $name);
    
    if ($result['success']) {
        send_response(['status' => 'success', 'data' => $result], 201);
    } else {
        send_response(['status' => 'error', 'message' => $result['errors']], 400);
    }
}
?>