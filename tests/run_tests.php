<?php
require_once __DIR__ . '/../includes/auth.php';

// Run all tests
echo "Running all tests...\n\n";

// Auth Tests
echo "=== Auth Tests ===\n";
require_once __DIR__ . '/test_auth.php';

// Payment Tests
echo "\n=== Payment Tests ===\n";
require_once __DIR__ . '/test_payment.php';

// Application Tests
echo "\n=== Application Tests ===\n";
require_once __DIR__ . '/test_application.php';

echo "\nAll test suites completed!\n";