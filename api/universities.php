<?php
/**
 * Universities API - EduBridge BD
 * Handles university data retrieval and filtering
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
            // Get all universities with optional filtering
            $country = $_GET['country'] ?? null;
            $partner_only = isset($_GET['partner']) && $_GET['partner'] === 'true';
            
            $query = "SELECT * FROM universities WHERE 1=1";
            $params = [];
            
            if ($country) {
                $query .= " AND country = ?";
                $params[] = $country;
            }
            
            if ($partner_only) {
                $query .= " AND is_partner = 1";
            }
            
            $query .= " ORDER BY ranking_world ASC, name ASC";
            $stmt = $db->prepare($query);
            $stmt->execute($params);
            $universities = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            send_response(['status' => 'success', 'data' => $universities, 'count' => count($universities)]);
            break;
            
        case 'countries':
            // Get list of available countries
            $stmt = $db->query("SELECT DISTINCT country, COUNT(*) as count FROM universities GROUP BY country ORDER BY country");
            $countries = $stmt->fetchAll(PDO::FETCH_ASSOC);
            send_response(['status' => 'success', 'data' => $countries]);
            break;
            
        case 'details':
            // Get single university details with its courses
            $id = $_GET['id'] ?? null;
            
            if (!$id) {
                send_response(['status' => 'error', 'message' => 'University ID required'], 400);
            }
            
            $stmt = $db->prepare("SELECT * FROM universities WHERE id = ?");
            $stmt->execute([$id]);
            $university = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$university) {
                send_response(['status' => 'error', 'message' => 'University not found'], 404);
            }
            
            // Get courses for this university
            $stmt = $db->prepare("SELECT * FROM university_courses WHERE university_id = ? ORDER BY is_popular DESC, name ASC");
            $stmt->execute([$id]);
            $courses = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            $university['courses'] = $courses;
            
            send_response(['status' => 'success', 'data' => $university]);
            break;
            
        case 'search':
            // Search universities by name or city
            $keyword = $_GET['q'] ?? '';
            if (empty($keyword)) {
                send_response(['status' => 'error', 'message' => 'Search keyword required'], 400);
            }
            
            $keyword = "%{$keyword}%";
            $stmt = $db->prepare("
                SELECT * FROM universities 
                WHERE name LIKE ? OR city LIKE ? OR country LIKE ?
                ORDER BY ranking_world ASC, name ASC
                LIMIT 50
            ");
            $stmt->execute([$keyword, $keyword, $keyword]);
            $universities = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            send_response(['status' => 'success', 'data' => $universities, 'count' => count($universities)]);
            break;
            
        case 'featured':
            // Get featured/partner universities
            $limit = min((int)($_GET['limit'] ?? 8), 20);
            $stmt = $db->prepare("
                SELECT * FROM universities 
                WHERE is_partner = 1 
                ORDER BY ranking_world ASC 
                LIMIT ?
            ");
            $stmt->execute([$limit]);
            $universities = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            send_response(['status' => 'success', 'data' => $universities]);
            break;
            
        default:
            send_response(['status' => 'error', 'message' => 'Invalid action'], 400);
    }
    
} catch (Exception $e) {
    error_log("Universities API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error'], 500);
}
?>
