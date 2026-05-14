<?php
/**
 * Courses API - EduBridge BD
 * Handles both IELTS preparation courses and university courses
 */

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

function send_response($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    $action = $_GET['action'] ?? 'list';
    
    switch($action) {
        case 'list':
        case 'ielts_courses':
            // Get IELTS preparation courses
            $courses = getIELTSCourses();
            send_response(['status' => 'success', 'data' => $courses]);
            break;
            
        case 'universities':
            // Get universities with optional filtering
            $country = $_GET['country'] ?? null;
            $query = "SELECT * FROM universities WHERE 1=1";
            $params = [];
            
            if ($country) {
                $query .= " AND country = ?";
                $params[] = $country;
            }
            
            $query .= " ORDER BY ranking_world ASC, name ASC";
            $stmt = $db->prepare($query);
            $stmt->execute($params);
            $universities = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $universities]);
            break;
            
        case 'university_courses':
            // Get university courses with optional filtering
            $university_id = $_GET['university_id'] ?? null;
            $level = $_GET['level'] ?? null;
            $country = $_GET['country'] ?? null;
            
            $query = "SELECT uc.*, u.name as university_name, u.country, u.city, u.ranking_world 
                      FROM university_courses uc 
                      JOIN universities u ON uc.university_id = u.id 
                      WHERE 1=1";
            $params = [];
            
            if ($university_id) {
                $query .= " AND uc.university_id = ?";
                $params[] = $university_id;
            }
            if ($level) {
                $query .= " AND uc.level = ?";
                $params[] = $level;
            }
            if ($country) {
                $query .= " AND u.country = ?";
                $params[] = $country;
            }
            
            $query .= " ORDER BY uc.is_popular DESC, u.ranking_world ASC";
            $stmt = $db->prepare($query);
            $stmt->execute($params);
            $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $courses]);
            break;
            
        case 'popular':
            // Get popular university courses
            $stmt = $db->query("
                SELECT uc.*, u.name as university_name, u.country, u.city, u.ranking_world 
                FROM university_courses uc 
                JOIN universities u ON uc.university_id = u.id 
                WHERE uc.is_popular = 1 
                ORDER BY u.ranking_world ASC 
                LIMIT 12
            ");
            $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $courses]);
            break;
            
        case 'search':
            // Search courses by keyword
            $keyword = $_GET['q'] ?? '';
            if (empty($keyword)) {
                send_response(['status' => 'error', 'message' => 'Search keyword required'], 400);
            }
            
            $keyword = "%{$keyword}%";
            $stmt = $db->prepare("
                SELECT uc.*, u.name as university_name, u.country, u.city, u.ranking_world 
                FROM university_courses uc 
                JOIN universities u ON uc.university_id = u.id 
                WHERE uc.name LIKE ? OR uc.description LIKE ? OR u.name LIKE ?
                ORDER BY uc.is_popular DESC, u.ranking_world ASC
                LIMIT 50
            ");
            $stmt->execute([$keyword, $keyword, $keyword]);
            $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $courses]);
            break;
            
        case 'details':
            // Get single course details
            $id = $_GET['id'] ?? null;
            $type = $_GET['type'] ?? 'university';
            
            if (!$id) {
                send_response(['status' => 'error', 'message' => 'Course ID required'], 400);
            }
            
            if ($type === 'university') {
                $stmt = $db->prepare("
                    SELECT uc.*, u.name as university_name, u.country, u.city, 
                           u.ranking_world, u.website, u.description as university_description,
                           u.tuition_min, u.tuition_max, u.acceptance_rate
                    FROM university_courses uc 
                    JOIN universities u ON uc.university_id = u.id 
                    WHERE uc.id = ?
                ");
                $stmt->execute([$id]);
                $course = $stmt->fetch(PDO::FETCH_ASSOC);
            } else {
                // Get from static IELTS courses
                $courses = getIELTSCourses();
                $course = null;
                foreach ($courses as $c) {
                    if ($c['id'] == $id) {
                        $course = $c;
                        break;
                    }
                }
            }
            
            if ($course) {
                send_response(['status' => 'success', 'data' => $course]);
            } else {
                send_response(['status' => 'error', 'message' => 'Course not found'], 404);
            }
            break;
            
        default:
            send_response(['status' => 'error', 'message' => 'Invalid action'], 400);
    }
    
} catch (Exception $e) {
    error_log("Courses API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error'], 500);
}

/**
 * Get IELTS Preparation Courses (static data)
 */
function getIELTSCourses() {
    return [
        // IELTS Preparation
        ['id' => 1, 'category' => 'IELTS Preparation', 'name' => 'IELTS Intensive Course', 'description' => 'Comprehensive IELTS preparation covering all sections with mock tests and personalized feedback', 'duration' => '8 weeks', 'price' => 25000, 'schedule' => 'Mon, Wed, Fri 6:00 PM - 8:00 PM', 'instructor' => 'Dr. Mahmud Rahman', 'maxStudents' => 25, 'current' => 15, 'discount' => 10],
        ['id' => 2, 'category' => 'IELTS Preparation', 'name' => 'IELTS Weekend Course', 'description' => 'Weekend-focused IELTS preparation for working professionals', 'duration' => '12 weeks', 'price' => 20000, 'schedule' => 'Sat, Sun 10:00 AM - 1:00 PM', 'instructor' => 'Farhana Ahmed', 'maxStudents' => 30, 'current' => 22, 'discount' => 0],
        ['id' => 3, 'category' => 'IELTS Preparation', 'name' => 'IELTS Express Course', 'description' => 'Accelerated IELTS preparation for quick learners', 'duration' => '4 weeks', 'price' => 18000, 'schedule' => 'Mon-Fri 4:00 PM - 6:00 PM', 'instructor' => 'Mohammad Karim', 'maxStudents' => 20, 'current' => 8, 'discount' => 15],
        ['id' => 4, 'category' => 'IELTS Preparation', 'name' => 'IELTS Writing Mastery', 'description' => 'Specialized course focusing on IELTS Writing Tasks 1 & 2', 'duration' => '6 weeks', 'price' => 15000, 'schedule' => 'Tue, Thu 7:00 PM - 9:00 PM', 'instructor' => 'Sabina Hossain', 'maxStudents' => 25, 'current' => 18, 'discount' => 0],
        ['id' => 5, 'category' => 'IELTS Preparation', 'name' => 'IELTS Speaking Pro', 'description' => 'Intensive speaking practice with expert trainers', 'duration' => '6 weeks', 'price' => 16000, 'schedule' => 'Mon, Wed 5:00 PM - 7:00 PM', 'instructor' => 'Rashid Khan', 'maxStudents' => 20, 'current' => 12, 'discount' => 5],
        ['id' => 6, 'category' => 'IELTS Preparation', 'name' => 'IELTS Advanced Band 8+', 'description' => 'Advanced course targeting Band 8+ scores', 'duration' => '10 weeks', 'price' => 30000, 'schedule' => 'Tue, Thu, Sat 5:00 PM - 7:00 PM', 'instructor' => 'Dr. Tanvir Ahmed', 'maxStudents' => 15, 'current' => 10, 'discount' => 0],
        
        // Test Preparation
        ['id' => 7, 'category' => 'Test Preparation', 'name' => 'TOEFL Preparation', 'description' => 'Comprehensive TOEFL test preparation course', 'duration' => '8 weeks', 'price' => 22000, 'schedule' => 'Mon, Wed, Fri 5:00 PM - 7:00 PM', 'instructor' => 'Rafiqul Islam', 'maxStudents' => 25, 'current' => 18, 'discount' => 10],
        ['id' => 8, 'category' => 'Test Preparation', 'name' => 'PTE Academic Course', 'description' => 'Complete PTE Academic exam preparation', 'duration' => '6 weeks', 'price' => 20000, 'schedule' => 'Tue, Thu 6:00 PM - 8:00 PM', 'instructor' => 'Sultana Begum', 'maxStudents' => 20, 'current' => 15, 'discount' => 0],
        ['id' => 9, 'category' => 'Test Preparation', 'name' => 'Duolingo English Test Prep', 'description' => 'Preparation for Duolingo English Test', 'duration' => '4 weeks', 'price' => 12000, 'schedule' => 'Mon, Wed 4:00 PM - 6:00 PM', 'instructor' => 'Mahbubur Rahman', 'maxStudents' => 30, 'current' => 22, 'discount' => 20],
        ['id' => 10, 'category' => 'Test Preparation', 'name' => 'GRE Preparation', 'description' => 'Graduate Record Examination preparation', 'duration' => '12 weeks', 'price' => 35000, 'schedule' => 'Tue, Thu, Sat 4:00 PM - 6:00 PM', 'instructor' => 'Dr. Kamal Uddin', 'maxStudents' => 20, 'current' => 12, 'discount' => 5],
        
        // English Language
        ['id' => 14, 'category' => 'English Language', 'name' => 'Basic English Course', 'description' => 'Foundation English course for beginners', 'duration' => '12 weeks', 'price' => 12000, 'schedule' => 'Mon, Wed 3:00 PM - 5:00 PM', 'instructor' => 'Azizul Islam', 'maxStudents' => 35, 'current' => 28, 'discount' => 10],
        ['id' => 15, 'category' => 'English Language', 'name' => 'English Speaking & Pronunciation', 'description' => 'Focus on speaking fluency and accent improvement', 'duration' => '8 weeks', 'price' => 15000, 'schedule' => 'Tue, Thu 4:00 PM - 6:00 PM', 'instructor' => 'Nusrat Jahan', 'maxStudents' => 25, 'current' => 20, 'discount' => 0],
        ['id' => 16, 'category' => 'English Language', 'name' => 'Business English', 'description' => 'Professional English for workplace communication', 'duration' => '10 weeks', 'price' => 18000, 'schedule' => 'Mon, Wed 6:00 PM - 8:00 PM', 'instructor' => 'Kamrul Hasan', 'maxStudents' => 30, 'current' => 15, 'discount' => 15],
        ['id' => 17, 'category' => 'English Language', 'name' => 'Advanced Grammar', 'description' => 'Comprehensive grammar course for advanced learners', 'duration' => '8 weeks', 'price' => 14000, 'schedule' => 'Sat, Sun 9:00 AM - 11:00 AM', 'instructor' => 'Farida Begum', 'maxStudents' => 25, 'current' => 18, 'discount' => 0],
    ];
}
?>