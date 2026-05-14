<?php
/**
 * Database Configuration and Connection Class (Singleton)
 * 
 * Centralized database access. Uses Config for credentials.
 */

require_once __DIR__ . '/config.php';

class Database {
    private static $instance = null;
    private $pdo;
    
    private function __construct() {
        $config = Config::getInstance();
        $dbConfig = $config->getDbConfig();
        
        try {
            $dsn = "mysql:host={$dbConfig['host']};port={$dbConfig['port']};dbname={$dbConfig['database']};charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_TIMEOUT => 5,
            ];
            
            $this->pdo = new PDO($dsn, $dbConfig['username'], $dbConfig['password'], $options);
            
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            if ($e->getCode() == 1049) {
                throw new Exception("Database '{$dbConfig['database']}' not found. Please run the setup script first.");
            }
            if ($e->getCode() == 1045) {
                throw new Exception("Access denied for database user. Please check credentials in .env file.");
            }
            throw new Exception("Database connection failed. Please ensure MySQL is running.");
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->pdo;
    }

    /**
     * Clean up expired sessions (garbage collection).
     * Call periodically (e.g., on login, or via cron).
     */
    public function cleanExpiredSessions() {
        try {
            $this->pdo->exec("DELETE FROM user_sessions WHERE expires_at < NOW()");
        } catch (Exception $e) {
            error_log("Session cleanup failed: " . $e->getMessage());
        }
    }
}
