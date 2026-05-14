<?php
session_start();

require_once '../includes/auth.php';
require_once '../includes/security.php';

header('Content-Type: application/json');
Security::setCorsHeaders();
Security::handlePreflight();

// Response handler
function send_response($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

try {
    $auth = new Auth();
    $user = $auth->getCurrentUser();
    
    if (!$user) {
        send_response(['status' => 'error', 'message' => 'Not authenticated'], 401);
    }
    
    $action = $_GET['action'] ?? ($_SERVER['REQUEST_METHOD'] === 'GET' ? 'get' : 'update');
    
    switch($action) {
        case 'get':
            handleGetProfile($user);
            break;
            
        case 'update':
            handleUpdateProfile($user);
            break;
            
        case 'upload_avatar':
            handleUploadAvatar($user);
            break;
            
        case 'get_education':
            handleGetEducation($user);
            break;
            
        case 'add_education':
            handleAddEducation($user);
            break;
            
        case 'update_education':
            handleUpdateEducation($user);
            break;
            
        case 'delete_education':
            handleDeleteEducation($user);
            break;
            
        case 'get_preferences':
            handleGetPreferences($user);
            break;
            
        case 'update_preferences':
            handleUpdatePreferences($user);
            break;
            
        case 'upload_document':
            handleUploadDocument($user);
            break;
            
        case 'get_documents':
            handleGetDocuments($user);
            break;
            
        case 'delete_document':
            handleDeleteDocument($user);
            break;
            
        default:
            send_response(['status' => 'error', 'message' => 'Invalid action'], 400);
    }
    
} catch (Exception $e) {
    error_log("Profile API Error: " . $e->getMessage());
    send_response(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()], 500);
}

function handleGetProfile($user) {
    try {
        $db = Database::getInstance()->getConnection();
        
        // Get full user profile data with stats
        $stmt = $db->prepare("
            SELECT 
                u.*,
                COUNT(DISTINCT a.id) as application_count,
                COUNT(DISTINCT e.id) as enrolled_courses_count,
                COALESCE(
                    ROUND(
                        (
                            (CASE WHEN u.first_name IS NOT NULL AND u.first_name != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.last_name IS NOT NULL AND u.last_name != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.email IS NOT NULL AND u.email != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.phone IS NOT NULL AND u.phone != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.date_of_birth IS NOT NULL THEN 1 ELSE 0 END) +
                            (CASE WHEN u.gender IS NOT NULL AND u.gender != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.nationality IS NOT NULL AND u.nationality != '' THEN 1 ELSE 0 END) +
                            (CASE WHEN u.profile_image IS NOT NULL THEN 1 ELSE 0 END)
                        ) / 8.0 * 100
                    ), 
                    0
                ) as profile_completion
            FROM users u
            LEFT JOIN applications a ON u.id = a.user_id
            LEFT JOIN course_enrollments e ON u.id = e.user_id
            WHERE u.id = ?
            GROUP BY u.id
        ");
        
        $stmt->execute([$user['id']]);
        $profile = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Remove sensitive information
        unset($profile['password_hash']);
        unset($profile['password']);
        unset($profile['reset_token']);
        unset($profile['verification_token']);
        
        // Format profile completion as integer
        $profile['profile_completion'] = (int)$profile['profile_completion'];
        
        send_response(['status' => 'success', 'data' => ['user' => $profile]]);
    } catch (Exception $e) {
        error_log("Profile get error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to retrieve profile data']);
    }
}

function handleUpdateProfile($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        
        // Validate input
        $allowedFields = ['first_name', 'last_name', 'phone', 'date_of_birth', 'gender', 'nationality'];
        $updates = [];
        $params = [];
        
        foreach ($allowedFields as $field) {
            if (isset($input[$field])) {
                $value = trim($input[$field]);
                
                // Basic validation
                switch($field) {
                    case 'first_name':
                    case 'last_name':
                        if (strlen($value) < 2) {
                            send_response(['status' => 'error', 'message' => ucfirst($field) . ' must be at least 2 characters'], 400);
                        }
                        break;
                        
                    case 'phone':
                        if (!empty($value)) {
                            // Remove any spaces, dashes, or formatting
                            $cleanPhone = preg_replace('/[\s\-\(\)]/', '', $value);
                            if (!preg_match('/^(\+?880)?01[3-9]\d{8}$/', $cleanPhone)) {
                                send_response(['status' => 'error', 'message' => 'Invalid phone number format'], 400);
                            }
                            $value = $cleanPhone;
                        }
                        break;
                        
                    case 'date_of_birth':
                        if (!empty($value) && !strtotime($value)) {
                            send_response(['status' => 'error', 'message' => 'Invalid date format'], 400);
                        }
                        break;
                        
                    case 'gender':
                        if (!empty($value) && !in_array($value, ['Male', 'Female', 'Other'])) {
                            send_response(['status' => 'error', 'message' => 'Invalid gender value'], 400);
                        }
                        break;
                }
                
                $updates[] = "$field = ?";
                $params[] = $value;
            }
        }
        
        if (empty($updates)) {
            send_response(['status' => 'error', 'message' => 'No valid fields to update'], 400);
        }
        
        $params[] = $user['id']; // Add user ID for WHERE clause
        
        $query = "UPDATE users SET " . implode(', ', $updates) . " WHERE id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute($params);
        
        if ($stmt->rowCount() > 0) {
            // Log activity
            $stmt = $db->prepare("
                INSERT INTO activity_logs (user_id, action, details)
                VALUES (?, 'profile_updated', ?)
            ");
            $stmt->execute([$user['id'], json_encode($input)]);
            
            send_response([
                'status' => 'success', 
                'message' => 'Profile updated successfully',
                'data' => array_merge($user, array_intersect_key($input, array_flip($allowedFields)))
            ]);
        } else {
            send_response(['status' => 'success', 'message' => 'No changes made to profile']);
        }
        
    } catch (Exception $e) {
        error_log("Profile update error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to update profile']);
    }
}

function handleUploadAvatar($user) {
    try {
        if (!isset($_FILES['avatar'])) {
            send_response(['status' => 'error', 'message' => 'No file uploaded'], 400);
        }
        
        $file = $_FILES['avatar'];
        
        // Validate file MIME type using finfo (not client-provided type)
        $allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
        
        if (!Security::validateFileMime($file['tmp_name'], $allowedMimes)) {
            send_response(['status' => 'error', 'message' => 'Invalid file type. Only JPG, PNG and GIF allowed.'], 400);
        }
        
        // Also validate extension
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, $allowedExtensions)) {
            send_response(['status' => 'error', 'message' => 'Invalid file extension.'], 400);
        }
        
        if ($file['size'] > 5242880) { // 5MB
            send_response(['status' => 'error', 'message' => 'File too large. Maximum size is 5MB.'], 400);
        }
        
        // Create uploads directory if it doesn't exist
        $uploadDir = '../assets/images/students/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        // Generate unique filename (extension already validated above)
        $filename = 'avatar_' . $user['id'] . '_' . time() . '.' . $extension;
        $filepath = $uploadDir . $filename;
        
        // Move uploaded file
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            send_response(['status' => 'error', 'message' => 'Failed to save file'], 500);
        }
        
        // Update database
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("UPDATE users SET profile_image = ? WHERE id = ?");
        $stmt->execute([$filename, $user['id']]);
        
        // Delete old avatar if exists
        if ($user['profile_image'] && file_exists($uploadDir . $user['profile_image'])) {
            unlink($uploadDir . $user['profile_image']);
        }
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'avatar_updated', ?)
        ");
        $stmt->execute([$user['id'], json_encode(['filename' => $filename])]);
        
        send_response([
            'status' => 'success',
            'data' => [
                'message' => 'Avatar uploaded successfully',
                'profile_image' => $filename
            ]
        ]);
        
    } catch (Exception $e) {
        error_log("Avatar upload error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to upload avatar']);
    }
}

function handleGetEducation($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            SELECT * FROM education_history 
            WHERE user_id = ? 
            ORDER BY end_date DESC, start_date DESC
        ");
        $stmt->execute([$user['id']]);
        $education = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        send_response(['status' => 'success', 'data' => $education]);
    } catch (Exception $e) {
        error_log("Get education error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to retrieve education history']);
    }
}

function handleAddEducation($user) {
    $logger = new ErrorHandler();
    try {
        $db = Database::getInstance()->getConnection();
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        
        // Validate required fields
        $required = ['institution', 'degree', 'field_of_study', 'start_date'];
        $missing = [];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                $missing[] = $field;
            }
        }
        
        if (!empty($missing)) {
            $logger->log(
                "Missing required fields for education record",
                'education',
                'error',
                [
                    'user_id' => $user['id'],
                    'missing_fields' => $missing,
                    'provided_data' => array_keys($input)
                ]
            );
            send_response([
                'status' => 'error',
                'message' => 'Required fields missing: ' . implode(', ', array_map(function($field) {
                    return ucfirst(str_replace('_', ' ', $field));
                }, $missing)),
                'fields' => $missing
            ], 400);
        }
        
        // Validate dates
        $dateErrors = [];
        if (!strtotime($input['start_date'])) {
            $dateErrors['start_date'] = 'Invalid date format. Use YYYY-MM-DD';
        }
        if (!empty($input['end_date'])) {
            if (!strtotime($input['end_date'])) {
                $dateErrors['end_date'] = 'Invalid date format. Use YYYY-MM-DD';
            } elseif (strtotime($input['end_date']) < strtotime($input['start_date'])) {
                $dateErrors['end_date'] = 'End date cannot be earlier than start date';
            }
        }
        
        if (!empty($dateErrors)) {
            $logger->log(
                "Invalid date values in education record",
                'education',
                'error',
                [
                    'user_id' => $user['id'],
                    'date_errors' => $dateErrors,
                    'provided_dates' => [
                        'start_date' => $input['start_date'],
                        'end_date' => $input['end_date'] ?? null
                    ]
                ]
            );
            send_response([
                'status' => 'error',
                'message' => 'Invalid date values provided',
                'errors' => $dateErrors
            ], 400);
        }
        
        $stmt = $db->prepare("
            INSERT INTO education_history (
                user_id, institution, degree, field_of_study, 
                start_date, end_date, grade, activities
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $user['id'],
            $input['institution'],
            $input['degree'],
            $input['field_of_study'],
            $input['start_date'],
            $input['end_date'] ?? null,
            $input['grade'] ?? null,
            $input['activities'] ?? null
        ]);
        
        $educationId = $db->lastInsertId();
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'education_added', ?)
        ");
        $stmt->execute([$user['id'], json_encode(['education_id' => $educationId])]);
        
        send_response([
            'status' => 'success',
            'message' => 'Education record added successfully',
            'data' => array_merge(['id' => $educationId], $input)
        ]);
        
    } catch (Exception $e) {
        error_log("Add education error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to add education record']);
    }
}

function handleUpdateEducation($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        
        if (empty($input['id'])) {
            send_response(['status' => 'error', 'message' => 'Education ID is required'], 400);
        }
        
        // Verify ownership
        $stmt = $db->prepare("SELECT id FROM education_history WHERE id = ? AND user_id = ?");
        $stmt->execute([$input['id'], $user['id']]);
        if (!$stmt->fetch()) {
            send_response(['status' => 'error', 'message' => 'Education record not found'], 404);
        }
        
        // Build update query
        $updates = [];
        $params = [];
        
        $fields = ['institution', 'degree', 'field_of_study', 'start_date', 'end_date', 'grade', 'activities'];
        foreach ($fields as $field) {
            if (isset($input[$field])) {
                $updates[] = "$field = ?";
                $params[] = $input[$field];
            }
        }
        
        if (empty($updates)) {
            send_response(['status' => 'error', 'message' => 'No fields to update'], 400);
        }
        
        $params[] = $input['id'];
        $params[] = $user['id'];
        
        $stmt = $db->prepare("
            UPDATE education_history 
            SET " . implode(', ', $updates) . "
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute($params);
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'education_updated', ?)
        ");
        $stmt->execute([$user['id'], json_encode(['education_id' => $input['id']])]);
        
        send_response([
            'status' => 'success',
            'message' => 'Education record updated successfully'
        ]);
        
    } catch (Exception $e) {
        error_log("Update education error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to update education record']);
    }
}

function handleDeleteEducation($user) {
    try {
        if (empty($_GET['id'])) {
            send_response(['status' => 'error', 'message' => 'Education ID is required'], 400);
        }
        
        $db = Database::getInstance()->getConnection();
        $educationId = $_GET['id'];
        
        // Verify ownership
        $stmt = $db->prepare("SELECT id FROM education_history WHERE id = ? AND user_id = ?");
        $stmt->execute([$educationId, $user['id']]);
        if (!$stmt->fetch()) {
            send_response(['status' => 'error', 'message' => 'Education record not found'], 404);
        }
        
        // Delete record
        $stmt = $db->prepare("DELETE FROM education_history WHERE id = ? AND user_id = ?");
        $stmt->execute([$educationId, $user['id']]);
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'education_deleted', ?)
        ");
        $stmt->execute([$user['id'], json_encode(['education_id' => $educationId])]);
        
        send_response([
            'status' => 'success',
            'message' => 'Education record deleted successfully'
        ]);
        
    } catch (Exception $e) {
        error_log("Delete education error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to delete education record']);
    }
}

function handleGetPreferences($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT * FROM study_preferences WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        $preferences = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($preferences) {
            // Decode all JSON fields
            $jsonFields = ['preferred_countries', 'preferred_study_levels', 'fields_of_interest', 'preferred_intakes'];
            foreach ($jsonFields as $field) {
                if (isset($preferences[$field]) && is_string($preferences[$field])) {
                    $decoded = json_decode($preferences[$field], true);
                    $preferences[$field] = $decoded !== null ? $decoded : [];
                }
            }
            if (isset($preferences['language_requirements']) && is_string($preferences['language_requirements'])) {
                $preferences['language_requirements'] = json_decode($preferences['language_requirements'], true);
            }
        }
        
        send_response(['status' => 'success', 'data' => $preferences ?: []]);
    } catch (Exception $e) {
        error_log("Get preferences error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to retrieve study preferences']);
    }
}

function handleUpdatePreferences($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        
        // Build data matching the study_preferences table schema (JSON columns)
        $data = [];
        
        // JSON array fields
        $jsonFields = ['preferred_countries', 'preferred_study_levels', 'fields_of_interest', 'preferred_intakes'];
        foreach ($jsonFields as $field) {
            if (isset($input[$field])) {
                $value = $input[$field];
                if (is_array($value)) {
                    $data[$field] = json_encode($value);
                } elseif (is_string($value)) {
                    $data[$field] = $value; // already JSON string
                }
            }
        }
        
        // Simple string/enum fields
        if (isset($input['budget_range'])) {
            $data['budget_range'] = $input['budget_range'];
        }
        if (isset($input['accommodation_preference'])) {
            $allowed = ['on-campus', 'off-campus', 'any'];
            if (in_array($input['accommodation_preference'], $allowed)) {
                $data['accommodation_preference'] = $input['accommodation_preference'];
            }
        }
        if (isset($input['work_study'])) {
            $data['work_study'] = $input['work_study'] ? 1 : 0;
        }
        if (isset($input['scholarship_required'])) {
            $data['scholarship_required'] = $input['scholarship_required'] ? 1 : 0;
        }
        if (isset($input['additional_info'])) {
            $data['additional_info'] = $input['additional_info'];
        }
        
        if (empty($data)) {
            send_response(['status' => 'error', 'message' => 'No valid fields provided'], 400);
        }
        
        // Check if preferences exist
        $stmt = $db->prepare("SELECT id FROM study_preferences WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        $exists = $stmt->fetch();
        
        if ($exists) {
            // Update
            $updates = [];
            $params = [];
            foreach ($data as $field => $value) {
                $updates[] = "$field = ?";
                $params[] = $value;
            }
            $params[] = $user['id'];
            
            $stmt = $db->prepare("
                UPDATE study_preferences 
                SET " . implode(', ', $updates) . "
                WHERE user_id = ?
            ");
            $stmt->execute($params);
        } else {
            // Insert
            $data['user_id'] = $user['id'];
            $fields = array_keys($data);
            $placeholders = str_repeat('?,', count($fields) - 1) . '?';
            
            $stmt = $db->prepare("
                INSERT INTO study_preferences (" . implode(', ', $fields) . ")
                VALUES ($placeholders)
            ");
            $stmt->execute(array_values($data));
        }
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'preferences_updated', ?)
        ");
        $stmt->execute([$user['id'], json_encode($input)]);
        
        send_response([
            'status' => 'success',
            'message' => 'Study preferences updated successfully',
            'data' => $input
        ]);
        
    } catch (Exception $e) {
        error_log("Update preferences error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to update study preferences']);
    }
}

function handleUploadDocument($user) {
    $logger = new ErrorHandler();
    try {
        if (!isset($_FILES['document'])) {
            $logger->log(
                "Document upload attempted without file",
                'documents',
                'error',
                [
                    'user_id' => $user['id'],
                    'post_data' => $_POST
                ]
            );
            send_response(['status' => 'error', 'message' => 'No document file was provided in the upload request'], 400);
        }
        
        $file = $_FILES['document'];
        $type = $_POST['document_type'] ?? null;
        
        if (!$type) {
            $logger->log(
                "Document upload attempted without type",
                'documents',
                'error',
                [
                    'user_id' => $user['id'],
                    'file_info' => [
                        'name' => $file['name'],
                        'type' => $file['type'],
                        'size' => $file['size']
                    ]
                ]
            );
            send_response(['status' => 'error', 'message' => 'Document type must be specified for the upload'], 400);
        }
        
        // Validate document type
        $validTypes = ['passport', 'transcript', 'certificate', 'recommendation', 'statement', 'resume', 'other'];
        if (!in_array($type, $validTypes)) {
            $logger->log(
                "Invalid document type provided",
                'documents',
                'error',
                [
                    'user_id' => $user['id'],
                    'provided_type' => $type,
                    'valid_types' => $validTypes
                ]
            );
            send_response([
                'status' => 'error',
                'message' => 'Invalid document type. Allowed types are: ' . implode(', ', $validTypes),
                'valid_types' => $validTypes
            ], 400);
        }
        
        // Validate file type
        $allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        
        if (!in_array($file['type'], $allowedTypes)) {
            send_response(['status' => 'error', 'message' => 'Invalid file type. Allowed types: PDF, JPG, PNG, DOC, DOCX'], 400);
        }
        
        if ($file['size'] > 10485760) { // 10MB
            send_response(['status' => 'error', 'message' => 'File too large. Maximum size is 10MB'], 400);
        }
        
        // Create uploads directory if it doesn't exist
        $uploadDir = '../uploads/documents/' . $user['id'] . '/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        // Generate unique filename
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = $type . '_' . time() . '_' . uniqid() . '.' . $extension;
        $filepath = $uploadDir . $filename;
        
        // Move uploaded file
        if (!move_uploaded_file($file['tmp_name'], $filepath)) {
            send_response(['status' => 'error', 'message' => 'Failed to save file'], 500);
        }
        
        // Save to database
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            INSERT INTO user_documents (
                user_id, document_type, file_name, original_name,
                file_size, mime_type
            ) VALUES (?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $user['id'],
            $type,
            $filename,
            $file['name'],
            $file['size'],
            $file['type']
        ]);
        
        $documentId = $db->lastInsertId();
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'document_uploaded', ?)
        ");
        $stmt->execute([$user['id'], json_encode([
            'document_id' => $documentId,
            'type' => $type,
            'filename' => $filename
        ])]);
        
        send_response([
            'status' => 'success',
            'message' => 'Document uploaded successfully',
            'data' => [
                'id' => $documentId,
                'document_type' => $type,
                'file_name' => $filename,
                'original_name' => $file['name']
            ]
        ]);
        
    } catch (Exception $e) {
        error_log("Document upload error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to upload document']);
    }
}

function handleGetDocuments($user) {
    try {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("
            SELECT * FROM user_documents 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        ");
        $stmt->execute([$user['id']]);
        $documents = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        send_response(['status' => 'success', 'data' => $documents]);
    } catch (Exception $e) {
        error_log("Get documents error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to retrieve documents']);
    }
}

function handleDeleteDocument($user) {
    $logger = new ErrorHandler();
    try {
        if (empty($_GET['id'])) {
            $logger->log(
                "Document deletion attempted without ID",
                'documents',
                'warning',
                [
                    'user_id' => $user['id'],
                    'request_data' => $_GET
                ]
            );
            send_response(['status' => 'error', 'message' => 'Document ID must be provided for deletion'], 400);
        }
        
        $db = Database::getInstance()->getConnection();
        $documentId = $_GET['id'];
        
        // Get document details and verify ownership
        $stmt = $db->prepare("SELECT * FROM user_documents WHERE id = ? AND user_id = ?");
        $stmt->execute([$documentId, $user['id']]);
        $document = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$document) {
            $logger->log(
                "Attempted to delete non-existent or unauthorized document",
                'documents',
                'warning',
                [
                    'user_id' => $user['id'],
                    'document_id' => $documentId,
                    'ip_address' => $_SERVER['REMOTE_ADDR']
                ]
            );
            send_response(['status' => 'error', 'message' => 'Document not found or access denied'], 404);
        }
        
        if (!$document) {
            send_response(['status' => 'error', 'message' => 'Document not found'], 404);
        }
        
        // Delete file
        $filepath = '../uploads/documents/' . $user['id'] . '/' . $document['file_name'];
        if (file_exists($filepath)) {
            unlink($filepath);
        }
        
        // Delete from database
        $stmt = $db->prepare("DELETE FROM user_documents WHERE id = ?");
        $stmt->execute([$documentId]);
        
        // Log activity
        $stmt = $db->prepare("
            INSERT INTO activity_logs (user_id, action, details)
            VALUES (?, 'document_deleted', ?)
        ");
        $stmt->execute([$user['id'], json_encode([
            'document_id' => $documentId,
            'type' => $document['document_type']
        ])]);
        
        send_response([
            'status' => 'success',
            'message' => 'Document deleted successfully'
        ]);
        
    } catch (Exception $e) {
        error_log("Delete document error: " . $e->getMessage());
        send_response(['status' => 'error', 'message' => 'Failed to delete document']);
    }
}
?>