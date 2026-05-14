<?php
/**
 * IELTS API - EduBridge BD
 * Handles IELTS test centers and test dates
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
    $action = $_GET['action'] ?? 'test_centers';
    
    switch($action) {
        case 'test_centers':
            // Get all active IELTS test centers
            $city = $_GET['city'] ?? null;
            
            $query = "SELECT * FROM ielts_test_centers WHERE is_active = 1";
            $params = [];
            
            if ($city) {
                $query .= " AND city = ?";
                $params[] = $city;
            }
            
            $query .= " ORDER BY city, name";
            $stmt = $db->prepare($query);
            $stmt->execute($params);
            $centers = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            send_response(['status' => 'success', 'data' => $centers]);
            break;
            
        case 'test_dates':
            // Get available test dates
            $center_id = $_GET['center_id'] ?? null;
            $test_type = $_GET['type'] ?? null; // Academic, General Training, UKVI
            $format = $_GET['format'] ?? null; // Computer, Paper
            
            $query = "SELECT td.*, tc.name as center_name, tc.city 
                      FROM ielts_test_dates td 
                      JOIN ielts_test_centers tc ON td.test_center_id = tc.id 
                      WHERE td.is_available = 1 AND td.test_date >= CURDATE()";
            $params = [];
            
            if ($center_id) {
                $query .= " AND td.test_center_id = ?";
                $params[] = $center_id;
            }
            if ($test_type) {
                $query .= " AND td.test_type = ?";
                $params[] = $test_type;
            }
            if ($format) {
                $query .= " AND td.test_format = ?";
                $params[] = $format;
            }
            
            $query .= " ORDER BY td.test_date ASC LIMIT 50";
            $stmt = $db->prepare($query);
            $stmt->execute($params);
            $dates = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            send_response(['status' => 'success', 'data' => $dates]);
            break;
            
        case 'cities':
            // Get list of cities with test centers
            $stmt = $db->query("SELECT DISTINCT city, COUNT(*) as center_count FROM ielts_test_centers WHERE is_active = 1 GROUP BY city ORDER BY city");
            $cities = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $cities]);
            break;
            
        case 'center_details':
            // Get single test center with upcoming dates
            $id = $_GET['id'] ?? null;
            
            if (!$id) {
                send_response(['status' => 'error', 'message' => 'Center ID required'], 400);
            }
            
            $stmt = $db->prepare("SELECT * FROM ielts_test_centers WHERE id = ?");
            $stmt->execute([$id]);
            $center = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$center) {
                send_response(['status' => 'error', 'message' => 'Test center not found'], 404);
            }
            
            // Get upcoming test dates
            $stmt = $db->prepare("
                SELECT * FROM ielts_test_dates 
                WHERE test_center_id = ? AND is_available = 1 AND test_date >= CURDATE()
                ORDER BY test_date ASC LIMIT 20
            ");
            $stmt->execute([$id]);
            $dates = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            $center['upcoming_dates'] = $dates;
            
            send_response(['status' => 'success', 'data' => $center]);
            break;
            
        case 'info':
            // Get general IELTS information
            $info = [
                'test_types' => [
                    ['id' => 'academic', 'name' => 'IELTS Academic', 'description' => 'For higher education and professional registration'],
                    ['id' => 'general', 'name' => 'IELTS General Training', 'description' => 'For work experience, training or migration'],
                    ['id' => 'ukvi', 'name' => 'IELTS for UKVI', 'description' => 'For UK visa and immigration purposes']
                ],
                'test_formats' => [
                    ['id' => 'computer', 'name' => 'Computer-delivered', 'description' => 'Take your test on a computer'],
                    ['id' => 'paper', 'name' => 'Paper-based', 'description' => 'Traditional paper-based test']
                ],
                'sections' => [
                    ['name' => 'Listening', 'duration' => '30 minutes', 'questions' => 40],
                    ['name' => 'Reading', 'duration' => '60 minutes', 'questions' => 40],
                    ['name' => 'Writing', 'duration' => '60 minutes', 'tasks' => 2],
                    ['name' => 'Speaking', 'duration' => '11-14 minutes', 'parts' => 3]
                ],
                'band_scores' => [
                    ['score' => '9', 'level' => 'Expert user'],
                    ['score' => '8', 'level' => 'Very good user'],
                    ['score' => '7', 'level' => 'Good user'],
                    ['score' => '6', 'level' => 'Competent user'],
                    ['score' => '5', 'level' => 'Modest user'],
                    ['score' => '4', 'level' => 'Limited user']
                ],
                'test_fee_bdt' => 24500,
                'ukvi_fee_bdt' => 27000
            ];
            
            send_response(['status' => 'success', 'data' => $info]);
            break;
            
        default:
            send_response(['status' => 'error', 'message' => 'Invalid action'], 400);
    }
    
} catch (Exception $e) {
    error_log("IELTS API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error'], 500);
}
?>
