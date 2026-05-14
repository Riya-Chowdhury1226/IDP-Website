<?php
/**
 * Database Setup and Installation Script
 * Run this script once to set up the database and tables
 * SECURITY: Only accessible from CLI or in development environment
 */

require_once __DIR__ . '/../includes/config.php';

// Only allow CLI or development environment
if (php_sapi_name() !== 'cli') {
    $config = Config::getInstance();
    if ($config->isProduction()) {
        http_response_code(403);
        die('Setup is disabled in production. Run via CLI.');
    }
}

// Enable error reporting for setup
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Database configuration from .env
$envConfig = Config::getInstance()->getDbConfig();
$config = [
    'host' => $envConfig['host'],
    'username' => $envConfig['username'],
    'password' => $envConfig['password'],
    'database' => $envConfig['database']
];

// HTML header
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IDP Database Setup</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .success { color: #28a745; }
        .error { color: #dc3545; }
        .info { color: #17a2b8; }
        .step { margin: 20px 0; padding: 15px; border-left: 4px solid #007bff; background: #f8f9fa; }
        pre { background: #f8f9fa; padding: 15px; border-radius: 5px; overflow-x: auto; }
        .btn {
            background: #007bff;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
        }
        .btn:hover { background: #0056b3; }
    </style>
</head>
<body>
    <div class="container">
        <h1>IDP Education Database Setup</h1>
        
        <?php
        if (isset($_GET['action']) && $_GET['action'] === 'install') {
            performInstallation($config);
        } else {
            showWelcome();
        }
        ?>
    </div>
</body>
</html>

<?php

function showWelcome() {
    ?>
    <div class="step">
        <h2>Welcome to IDP Database Setup</h2>
        <p>This script will set up the database and tables required for the IDP Education website.</p>
        
        <h3>Prerequisites:</h3>
        <ul>
            <li>XAMPP/WAMP/LAMP server running</li>
            <li>MySQL/MariaDB service started</li>
            <li>PHP 7.4 or higher</li>
        </ul>
        
        <h3>What will be created:</h3>
        <ul>
            <li>Database: <code>idp_website</code></li>
            <li>Tables: users, user_sessions, consultation_requests, newsletter_subscribers, course_inquiries, user_wishlist, applications, cost_calculations, contact_submissions, activity_logs</li>
            <li>Sample admin user (email: admin@idp.com, password: admin123)</li>
            <li>Sample data for testing</li>
        </ul>
        
        <p><strong>Note:</strong> Make sure to update the database configuration in the following files after installation:</p>
        <ul>
            <li><code>includes/auth.php</code></li>
            <li><code>auth_api.php</code></li>
            <li><code>api.php</code></li>
        </ul>
        
        <a href="?action=install" class="btn">Start Installation</a>
    </div>
    <?php
}

function performInstallation($config) {
    echo "<h2>Installation Progress</h2>";
    
    try {
        // Step 1: Connect to MySQL (without database)
        echo "<div class='step'>";
        echo "<h3>Step 1: Connecting to MySQL...</h3>";
        
        $pdo = new PDO(
            "mysql:host={$config['host']}", 
            $config['username'], 
            $config['password']
        );
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        echo "<p class='success'>✓ Connected to MySQL successfully</p>";
        echo "</div>";
        
        // Step 2: Create database
        echo "<div class='step'>";
        echo "<h3>Step 2: Creating database...</h3>";
        
        $pdo->exec("CREATE DATABASE IF NOT EXISTS {$config['database']}");
        $pdo->exec("USE {$config['database']}");
        
        echo "<p class='success'>✓ Database '{$config['database']}' created/selected</p>";
        echo "</div>";
        
        // Step 3: Create tables
        echo "<div class='step'>";
        echo "<h3>Step 3: Creating tables...</h3>";
        
        $sqlFile = '../database/schema.sql';
        if (file_exists($sqlFile)) {
            $sql = file_get_contents($sqlFile);
            
            // Split SQL by semicolons and execute each statement
            $statements = array_filter(array_map('trim', explode(';', $sql)));
            
            foreach ($statements as $statement) {
                if (!empty($statement) && !preg_match('/^--/', $statement)) {
                    try {
                        $pdo->exec($statement);
                    } catch (PDOException $e) {
                        // Continue if table exists or other non-critical errors
                        if (strpos($e->getMessage(), 'already exists') === false) {
                            echo "<p class='error'>Warning: " . $e->getMessage() . "</p>";
                        }
                    }
                }
            }
            
            echo "<p class='success'>✓ Database tables created successfully</p>";
        } else {
            echo "<p class='error'>✗ Schema file not found: {$sqlFile}</p>";
            echo "<p class='info'>Please make sure the ../database/schema.sql file exists.</p>";
            return;
        }
        echo "</div>";
        
        // Step 4: Test database connection with new setup
        echo "<div class='step'>";
        echo "<h3>Step 4: Testing database setup...</h3>";
        
        // Test user table
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
        $userCount = $stmt->fetch()['count'];
        
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM consultation_requests");
        $consultationCount = $stmt->fetch()['count'];
        
        echo "<p class='success'>✓ Users table: {$userCount} records</p>";
        echo "<p class='success'>✓ Consultation requests table: {$consultationCount} records</p>";
        echo "</div>";
        
        // Step 5: Configuration instructions
        echo "<div class='step'>";
        echo "<h3>Step 5: Configuration</h3>";
        echo "<p class='info'>Database setup completed successfully!</p>";
        echo "<h4>Sample Admin Login:</h4>";
        echo "<ul>";
        echo "<li>Email: <code>admin@idp.com</code></li>";
        echo "<li>Password: <code>admin123</code></li>";
        echo "</ul>";
        
        echo "<h4>Next Steps:</h4>";
        echo "<ol>";
        echo "<li>Update database configuration in your PHP files if needed</li>";
        echo "<li>Test the login functionality</li>";
        echo "<li>Start using the forms throughout the website</li>";
        echo "<li>Delete or secure this setup file</li>";
        echo "</ol>";
        
        echo "<h4>Test the Setup:</h4>";
        echo "<a href='login.html' class='btn'>Test Login Page</a> ";
        echo "<a href='signup.html' class='btn'>Test Signup Page</a> ";
        echo "<a href='index.html' class='btn'>Go to Homepage</a>";
        echo "</div>";
        
    } catch (PDOException $e) {
        echo "<div class='step'>";
        echo "<h3 class='error'>Installation Failed</h3>";
        echo "<p class='error'>Error: " . $e->getMessage() . "</p>";
        echo "<p class='info'>Please check your database configuration and try again.</p>";
        echo "</div>";
    }
}

// Test database connection function
function testDatabaseConnection($config) {
    try {
        $pdo = new PDO(
            "mysql:host={$config['host']};dbname={$config['database']}", 
            $config['username'], 
            $config['password']
        );
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return true;
    } catch (PDOException $e) {
        return false;
    }
}
?>

