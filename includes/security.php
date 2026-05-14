<?php
/**
 * EduBridge Security Middleware
 * 
 * Provides centralized CORS handling, CSRF protection, 
 * rate limiting, and input sanitization.
 */

require_once __DIR__ . '/config.php';

class Security {
    
    /**
     * Set proper CORS headers based on config.
     * Call at the top of every API endpoint.
     */
    public static function setCorsHeaders() {
        $config = Config::getInstance();
        $allowedOrigins = $config->getCorsOrigins();
        
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        
        if (in_array($origin, $allowedOrigins)) {
            header("Access-Control-Allow-Origin: $origin");
        } else {
            // In development, allow localhost variants
            if (!$config->isProduction()) {
                // Allow any localhost origin in dev
                if (preg_match('/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin)) {
                    header("Access-Control-Allow-Origin: $origin");
                } else {
                    // Default to first configured origin
                    header("Access-Control-Allow-Origin: " . ($allowedOrigins[0] ?? 'http://localhost'));
                }
            }
        }
        
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, X-Requested-With');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Max-Age: 86400');
    }

    /**
     * Handle CORS preflight requests.
     * Call after setCorsHeaders() — exits for OPTIONS.
     */
    public static function handlePreflight() {
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(204);
            exit(0);
        }
    }

    /**
     * Generate a CSRF token and store in session.
     */
    public static function generateCsrfToken() {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    /**
     * Validate CSRF token from header or body.
     * Returns true if valid, false otherwise.
     */
    public static function validateCsrfToken() {
        if (session_status() !== PHP_SESSION_ACTIVE) {
            session_start();
        }
        
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] 
            ?? $_POST['csrf_token'] 
            ?? null;
        
        if (!$token) {
            // Try JSON body
            $input = json_decode(file_get_contents('php://input'), true);
            $token = $input['csrf_token'] ?? null;
        }
        
        if (empty($_SESSION['csrf_token']) || empty($token)) {
            return false;
        }
        
        return hash_equals($_SESSION['csrf_token'], $token);
    }

    /**
     * Simple file-based rate limiter.
     * Returns true if request is ALLOWED, false if RATE-LIMITED.
     * 
     * @param string $key   Unique key (e.g., 'login_' . $ip)
     * @param int    $limit Max requests allowed
     * @param int    $window Time window in seconds
     */
    public static function rateLimit($key, $limit = 60, $window = 60) {
        $cacheDir = dirname(__DIR__) . '/includes/cache';
        if (!file_exists($cacheDir)) {
            @mkdir($cacheDir, 0755, true);
        }
        
        $file = $cacheDir . '/' . md5($key) . '.rate';
        $now = time();
        $attempts = [];
        
        if (file_exists($file)) {
            $data = @file_get_contents($file);
            $attempts = $data ? json_decode($data, true) : [];
            if (!is_array($attempts)) $attempts = [];
        }
        
        // Remove expired entries
        $attempts = array_filter($attempts, function($timestamp) use ($now, $window) {
            return ($now - $timestamp) < $window;
        });
        
        if (count($attempts) >= $limit) {
            return false; // Rate limited
        }
        
        $attempts[] = $now;
        @file_put_contents($file, json_encode(array_values($attempts)));
        
        return true; // Allowed
    }

    /**
     * Sanitize a string for safe HTML output.
     */
    public static function sanitize($input) {
        if (is_array($input)) {
            return array_map([self::class, 'sanitize'], $input);
        }
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }

    /**
     * Validate file upload MIME type using finfo (server-side).
     * Returns the actual MIME type or false if file is invalid.
     * 
     * @param string $filePath  Temp file path ($_FILES['x']['tmp_name'])
     * @param array  $allowed   Allowed MIME types
     */
    public static function validateFileMime($filePath, array $allowed) {
        if (!file_exists($filePath)) return false;
        
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($filePath);
        
        if (in_array($mime, $allowed)) {
            return $mime;
        }
        
        return false;
    }

    /**
     * Check if request method matches expected. 
     * Sends 405 and exits if not.
     */
    public static function requireMethod($method) {
        if ($_SERVER['REQUEST_METHOD'] !== strtoupper($method)) {
            http_response_code(405);
            echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
            exit;
        }
    }

    /**
     * Require authentication. 
     * Returns the user array or sends 401 and exits.
     */
    public static function requireAuth($auth) {
        $user = $auth->getCurrentUser();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Authentication required']);
            exit;
        }
        return $user;
    }

    /**
     * Send standard JSON error response and exit.
     */
    public static function sendError($message, $statusCode = 400) {
        http_response_code($statusCode);
        echo json_encode(['status' => 'error', 'message' => $message]);
        exit;
    }
}
