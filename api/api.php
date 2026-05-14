<?php
session_start();

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

// Use the centralized Database class instead of separate connection
function getDBConnection() {
    try {
        return Database::getInstance()->getConnection();
    } catch(Exception $e) {
        return null;
    }
}

// Handle different API endpoints
$request_method = $_SERVER['REQUEST_METHOD'];
$endpoint = $_GET['endpoint'] ?? '';

switch($endpoint) {
    case 'course_search':
        handleCourseSearch();
        break;
    case 'consultation':
        handleConsultationRequest();
        break;
    case 'ai_recommendation':
        handleAIRecommendation();
        break;
    case 'cost_calculation':
        handleCostCalculation();
        break;
    case 'newsletter':
        handleNewsletterSignup();
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found']);
}

function handleCourseSearch() {
    $query = $_GET['q'] ?? '';
    
    // Sample course data
    $courses = [
        [
            'name' => 'Computer Science',
            'category' => 'STEM',
            'universities' => ['MIT', 'Stanford', 'Carnegie Mellon', 'UC Berkeley'],
            'average_salary' => 95000,
            'job_growth' => '22%',
            'duration' => '4 years'
        ],
        [
            'name' => 'Data Science',
            'category' => 'STEM',
            'universities' => ['Berkeley', 'NYU', 'Columbia', 'University of Washington'],
            'average_salary' => 105000,
            'job_growth' => '31%',
            'duration' => '2 years'
        ],
        [
            'name' => 'MBA',
            'category' => 'Business',
            'universities' => ['Harvard', 'Wharton', 'Kellogg', 'Stanford GSB'],
            'average_salary' => 120000,
            'job_growth' => '8%',
            'duration' => '2 years'
        ],
        [
            'name' => 'Medicine',
            'category' => 'Health',
            'universities' => ['Johns Hopkins', 'UCSF', 'Mayo Clinic', 'Harvard Medical'],
            'average_salary' => 250000,
            'job_growth' => '4%',
            'duration' => '4 years'
        ],
        [
            'name' => 'Artificial Intelligence',
            'category' => 'STEM',
            'universities' => ['MIT', 'Stanford', 'CMU', 'Georgia Tech'],
            'average_salary' => 130000,
            'job_growth' => '35%',
            'duration' => '2 years'
        ]
    ];
    
    if ($query) {
        $filtered_courses = array_filter($courses, function($course) use ($query) {
            return stripos($course['name'], $query) !== false;
        });
        echo json_encode(['courses' => array_values($filtered_courses)]);
    } else {
        echo json_encode(['courses' => $courses]);
    }
}

function handleConsultationRequest() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $required_fields = ['name', 'email', 'phone', 'destination'];
    foreach ($required_fields as $field) {
        if (empty($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
    }
    
    // Validate email
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid email address']);
        return;
    }
    
    // Save to database (if available)
    $pdo = getDBConnection();
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("
                INSERT INTO consultation_requests (name, email, phone, destination, created_at) 
                VALUES (?, ?, ?, ?, NOW())
            ");
            $stmt->execute([
                $input['name'],
                $input['email'],
                $input['phone'],
                $input['destination']
            ]);
        } catch(Exception $e) {
            // Continue without database for demo
        }
    }
    
    // Send email notification (simulated)
    $email_sent = sendConsultationEmail($input);
    
    echo json_encode([
        'success' => true,
        'message' => 'Consultation request submitted successfully! We will contact you within 24 hours.',
        'email_sent' => $email_sent
    ]);
}

function handleAIRecommendation() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Simulate AI processing delay
    sleep(1);
    
    $recommendations = generateAIRecommendations($input);
    
    echo json_encode([
        'success' => true,
        'recommendations' => $recommendations,
        'ai_confidence' => '94%'
    ]);
}

function generateAIRecommendations($criteria) {
    // Sample AI-generated recommendations based on criteria
    $universities = [
        [
            'name' => 'Stanford University',
            'course' => $criteria['course'] ?? 'Computer Science',
            'match_percentage' => 95,
            'tuition_per_year' => 55000,
            'location' => 'California, USA',
            'scholarships' => ['Merit-based', 'Need-based'],
            'requirements' => [
                'GPA' => '3.7+',
                'GRE' => '320+',
                'TOEFL' => '100+',
                'Work Experience' => 'Preferred'
            ],
            'ranking' => 2,
            'acceptance_rate' => '4.3%'
        ],
        [
            'name' => 'MIT',
            'course' => $criteria['course'] ?? 'Computer Science',
            'match_percentage' => 92,
            'tuition_per_year' => 53000,
            'location' => 'Massachusetts, USA',
            'scholarships' => ['Need-based', 'Research assistantships'],
            'requirements' => [
                'GPA' => '3.8+',
                'GRE' => '325+',
                'TOEFL' => '100+',
                'Research Experience' => 'Required'
            ],
            'ranking' => 1,
            'acceptance_rate' => '6.7%'
        ],
        [
            'name' => 'Carnegie Mellon University',
            'course' => $criteria['course'] ?? 'Computer Science',
            'match_percentage' => 88,
            'tuition_per_year' => 50000,
            'location' => 'Pennsylvania, USA',
            'scholarships' => ['Merit-based', 'TA positions'],
            'requirements' => [
                'GPA' => '3.6+',
                'GRE' => '315+',
                'TOEFL' => '95+',
                'Programming Experience' => 'Required'
            ],
            'ranking' => 3,
            'acceptance_rate' => '15.4%'
        ]
    ];
    
    // Filter based on budget if provided
    if (!empty($criteria['budget'])) {
        $budget_range = explode('-', $criteria['budget']);
        $max_budget = (int)str_replace(['$', ','], '', end($budget_range));
        
        $universities = array_filter($universities, function($uni) use ($max_budget) {
            return $uni['tuition_per_year'] <= $max_budget;
        });
    }
    
    return array_values($universities);
}

function handleCostCalculation() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    $country = $input['country'] ?? '';
    $duration = (int)($input['duration'] ?? 1);
    $tuition_range = $input['tuition'] ?? '';
    $living_style = $input['living'] ?? '';
    
    // Calculate costs based on country and other factors
    $cost_breakdown = calculateDetailedCosts($country, $duration, $tuition_range, $living_style);
    
    echo json_encode([
        'success' => true,
        'breakdown' => $cost_breakdown,
        'currency' => 'USD',
        'calculated_at' => date('Y-m-d H:i:s')
    ]);
}

function calculateDetailedCosts($country, $duration, $tuition_range, $living_style) {
    // Base costs by country
    $country_factors = [
        'usa' => ['tuition_multiplier' => 1.0, 'living_base' => 1200],
        'uk' => ['tuition_multiplier' => 0.8, 'living_base' => 1000],
        'canada' => ['tuition_multiplier' => 0.6, 'living_base' => 900],
        'australia' => ['tuition_multiplier' => 0.7, 'living_base' => 1100]
    ];
    
    $factor = $country_factors[$country] ?? $country_factors['usa'];
    
    // Calculate tuition
    $tuition_per_year = (int)str_replace(['$', ','], '', $tuition_range) * $factor['tuition_multiplier'];
    $total_tuition = $tuition_per_year * $duration;
    
    // Calculate living costs
    $living_multipliers = [
        'basic' => 1.0,
        'moderate' => 1.5,
        'comfortable' => 2.2
    ];
    
    $living_per_month = $factor['living_base'] * ($living_multipliers[$living_style] ?? 1.0);
    $total_living = $living_per_month * 12 * $duration;
    
    // Additional costs
    $visa_fees = 500;
    $insurance = 1200 * $duration;
    $books_supplies = 1000 * $duration;
    $travel = 2000;
    $miscellaneous = ($total_tuition + $total_living) * 0.10; // 10%
    
    $other_costs = $visa_fees + $insurance + $books_supplies + $travel + $miscellaneous;
    $total_cost = $total_tuition + $total_living + $other_costs;
    
    return [
        'tuition' => $total_tuition,
        'living' => $total_living,
        'other' => $other_costs,
        'breakdown' => [
            'visa_fees' => $visa_fees,
            'insurance' => $insurance,
            'books_supplies' => $books_supplies,
            'travel' => $travel,
            'miscellaneous' => $miscellaneous
        ],
        'total' => $total_cost,
        'duration_years' => $duration
    ];
}

function handleNewsletterSignup() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (empty($input['email'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Email is required']);
        return;
    }
    
    if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid email address']);
        return;
    }
    
    // Save to database (if available)
    $pdo = getDBConnection();
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("
                INSERT INTO newsletter_subscribers (email, subscribed_at) 
                VALUES (?, NOW()) 
                ON DUPLICATE KEY UPDATE subscribed_at = NOW()
            ");
            $stmt->execute([$input['email']]);
        } catch(Exception $e) {
            // Continue without database for demo
        }
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Successfully subscribed to newsletter!'
    ]);
}

function sendConsultationEmail($data) {
    // In a real application, you would use a proper email service
    // For demo purposes, we'll just simulate sending an email
    
    $to = 'admin@idp.com';
    $subject = 'New Consultation Request';
    $message = "
        New consultation request received:
        
        Name: {$data['name']}
        Email: {$data['email']}
        Phone: {$data['phone']}
        Destination: {$data['destination']}
        
        Please contact the student within 24 hours.
    ";
    
    // Simulate email sending
    return true; // In real app: return mail($to, $subject, $message);
}

// Database setup function (call this once to create tables)
function setupDatabase() {
    $pdo = getDBConnection();
    if (!$pdo) {
        return false;
    }
    
    try {
        // Create consultation requests table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS consultation_requests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                destination VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ");
        
        // Create newsletter subscribers table
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS newsletter_subscribers (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(100) UNIQUE NOT NULL,
                subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ");
        
        return true;
    } catch(Exception $e) {
        return false;
    }
}

// If setup parameter is provided, create database tables
if (isset($_GET['setup']) && $_GET['setup'] === 'database') {
    $setup_result = setupDatabase();
    echo json_encode(['database_setup' => $setup_result]);
}
?>

