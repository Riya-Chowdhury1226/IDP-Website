<?php
/**
 * EduBridge Professional Error Handler
 * 
 * This class handles error logging and management for the EduBridge application.
 * Uses Config for environment detection.
 */

require_once __DIR__ . '/config.php';

class ErrorHandler {
    /**
     * @var bool Production environment flag
     */
    private $isProduction;
    
    /**
     * @var string Log directory path
     */
    private $logDir;

    public function __construct() {
        $config = Config::getInstance();
        $this->isProduction = $config->isProduction();
        
        $this->logDir = dirname(__FILE__) . "/logs";
        if (!file_exists($this->logDir)) {
            mkdir($this->logDir, 0755, true);
        }

        // Register error handler
        set_error_handler([$this, 'handleError']);
    }

    /**
     * Custom error handler function
     * @param int $errno Error number
     * @param string $errstr Error message
     * @param string $errfile File where error occurred
     * @param int $errline Line number where error occurred
     * @return bool
     */
    public function handleError($errno, $errstr, $errfile, $errline) {
        // Log error to file for admin reference
        $timestamp = date('Y-m-d H:i:s');
        $errorMsg = "$timestamp: $errstr in $errfile on line $errline\n";
        error_log($errorMsg, 3, $this->logDir . "/error.log");
        
        // Only show errors in development environment
        if (!$this->isProduction) {
            echo "<div style='background: #fee2e2; border: 1px solid #ef4444; color: #b91c1c; padding: 15px; margin: 15px; border-radius: 8px;'>";
            echo "<strong>Error:</strong> " . htmlspecialchars($errstr) . "<br>";
            echo "<small>In " . htmlspecialchars($errfile) . " on line " . htmlspecialchars($errline) . "</small>";
            echo "</div>";
        }
        
        // Don't execute PHP's internal error handler
        return true;
    }

    /**
     * Formats error details into a standardized message
     * @param string $message Base error message
     * @param array $context Additional context information
     * @param string $code Error code (optional)
     * @return string Formatted error message
     */
    public function formatError($message, array $context = [], $code = '') {
        $errorMsg = $code ? "[$code] " : '';
        $errorMsg .= $message;
        
        if (!empty($context)) {
            $contextStr = [];
            foreach ($context as $key => $value) {
                if (is_array($value)) {
                    $value = json_encode($value);
                }
                $contextStr[] = "$key: $value";
            }
            $errorMsg .= ' | Context: ' . implode(', ', $contextStr);
        }
        
        return $errorMsg;
    }

    /**
     * Log a message to the error log
     * @param string $message Message to log
     * @param string $type Log type (e.g., 'error', 'info', 'debug')
     * @param string $level Error level
     * @param array $context Additional context for the log
     * @return void
     */
    public function log($message, $type = 'general', $level = 'info', array $context = []) {
        $timestamp = date('Y-m-d H:i:s');
        $requestId = substr(uniqid(), -6); // Short unique identifier for tracing
        $requestInfo = [
            'url' => $_SERVER['REQUEST_URI'] ?? 'unknown',
            'method' => $_SERVER['REQUEST_METHOD'] ?? 'unknown',
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
        ];
        
        $logData = [
            'timestamp' => $timestamp,
            'request_id' => $requestId,
            'type' => $type,
            'level' => $level,
            'message' => $message,
            'context' => $context,
            'request' => $requestInfo
        ];
        
        $logMessage = json_encode($logData) . "\n";
        error_log($logMessage, 3, $this->logDir . "/{$type}.log");
        
        return $requestId; // Return request ID for reference
    }

    /**
     * Safe redirect function
     * @param string $url URL to redirect to
     * @param int $statusCode HTTP status code
     * @return void
     */
    public function safeRedirect($url, $statusCode = 302) {
        // Validate URL format
        if (!filter_var($url, FILTER_VALIDATE_URL) && !str_starts_with($url, '/')) {
            $url = '/'; // Default to home if invalid URL
        }
        
        header('Location: ' . $url, true, $statusCode);
        exit();
    }

    /**
     * Sanitize output for safe display
     * @param string $output String to sanitize
     * @return string Sanitized string
     */
    public function sanitizeOutput($output) {
        return htmlspecialchars($output, ENT_QUOTES, 'UTF-8');
    }

    /**
     * Start output buffer to clean debug messages
     * @return void
     */
    public function startOutputBuffer() {
        if ($this->isProduction) {
            ob_start(function($buffer) {
                // Remove common debug output patterns
                $buffer = preg_replace('/<script>.*?alert\([\'"]JavaScript is working[\'"].*?\).*?<\/script>/s', '', $buffer);
                $buffer = preg_replace('/<div class="debug-message">.*?<\/div>/s', '', $buffer);
                $buffer = preg_replace('/console\.log\([\'"].*?[\'"]\);/', '', $buffer);
                
                return $buffer;
            });
        }
    }
}