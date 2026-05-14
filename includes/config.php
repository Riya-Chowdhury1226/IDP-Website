<?php
/**
 * EduBridge Configuration Loader
 * 
 * Loads configuration from .env file and provides centralized access.
 * Replaces all hardcoded credentials across the application.
 */

class Config {
    private static $instance = null;
    private $config = [];
    private $loaded = false;

    private function __construct() {
        $this->loadEnv();
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Load .env file from project root
     */
    private function loadEnv() {
        if ($this->loaded) return;

        $envFile = dirname(__DIR__) . '/.env';
        
        if (!file_exists($envFile)) {
            // Fall back to defaults if no .env file
            $this->setDefaults();
            $this->loaded = true;
            return;
        }

        $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $line = trim($line);
            // Skip comments
            if (strpos($line, '#') === 0) continue;
            
            $parts = explode('=', $line, 2);
            if (count($parts) === 2) {
                $key = trim($parts[0]);
                $value = trim($parts[1]);
                // Remove surrounding quotes
                $value = trim($value, '"\'');
                $this->config[$key] = $value;
            }
        }

        $this->loaded = true;
    }

    /**
     * Set default values (development fallback)
     */
    private function setDefaults() {
        $this->config = [
            'APP_ENV' => 'development',
            'APP_URL' => 'http://localhost/sharmin_idp_january/idp',
            'APP_DEBUG' => 'true',
            'DB_HOST' => 'localhost',
            'DB_PORT' => '3306',
            'DB_NAME' => 'idp_website',
            'DB_USER' => 'root',
            'DB_PASS' => '',
            'CORS_ALLOWED_ORIGINS' => 'http://localhost,http://127.0.0.1',
            'SMTP_HOST' => 'smtp.example.com',
            'SMTP_PORT' => '587',
            'SMTP_USER' => 'user@example.com',
            'SMTP_PASS' => 'secret',
            'SMTP_SECURE' => 'tls',
            'MAIL_FROM_ADDRESS' => 'noreply@edubridge-bd.com',
            'MAIL_FROM_NAME' => 'EduBridge Bangladesh',
        ];
    }

    /**
     * Get a configuration value
     */
    public function get($key, $default = null) {
        return $this->config[$key] ?? $default;
    }

    /**
     * Check if we're in production
     */
    public function isProduction() {
        return $this->get('APP_ENV', 'development') === 'production';
    }

    /**
     * Check if debug mode is enabled
     */
    public function isDebug() {
        return $this->get('APP_DEBUG', 'false') === 'true';
    }

    /**
     * Get database configuration array
     */
    public function getDbConfig() {
        return [
            'host' => $this->get('DB_HOST', 'localhost'),
            'port' => $this->get('DB_PORT', '3306'),
            'database' => $this->get('DB_NAME', 'idp_website'),
            'username' => $this->get('DB_USER', 'root'),
            'password' => $this->get('DB_PASS', ''),
        ];
    }

    /**
     * Get SMTP configuration array
     */
    public function getSmtpConfig() {
        return [
            'host' => $this->get('SMTP_HOST', 'smtp.example.com'),
            'port' => (int) $this->get('SMTP_PORT', '587'),
            'username' => $this->get('SMTP_USER', ''),
            'password' => $this->get('SMTP_PASS', ''),
            'secure' => $this->get('SMTP_SECURE', 'tls'),
            'from_address' => $this->get('MAIL_FROM_ADDRESS', 'noreply@edubridge-bd.com'),
            'from_name' => $this->get('MAIL_FROM_NAME', 'EduBridge Bangladesh'),
        ];
    }

    /**
     * Get allowed CORS origins as array
     */
    public function getCorsOrigins() {
        $origins = $this->get('CORS_ALLOWED_ORIGINS', 'http://localhost');
        return array_map('trim', explode(',', $origins));
    }

    /**
     * Get the application base URL
     */
    public function getAppUrl() {
        return rtrim($this->get('APP_URL', 'http://localhost'), '/');
    }
}
