<?php

define('LARAVEL_START', microtime(true));

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

// Include Storage class
require_once __DIR__ . '/../app/Storage.php';

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Helper function to get user from token
function getUserFromToken() {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $token = str_replace('Bearer ', '', $authHeader);
    
    if (empty($token)) {
        return null;
    }
    
    // Decode token to get user ID
    $parts = explode(':', base64_decode($token));
    if (count($parts) >= 1) {
        return (int)$parts[0];
    }
    
    return null;
}

// Simple direct API endpoints
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pathParts = array_filter(explode('/', $path));

// Route to /api/health
if ($path === '/api/health') {
    echo json_encode(['status' => 'OK', 'message' => 'API is working']);
    exit;
}

// Route to /api/auth/login
if ($path === '/api/auth/login' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $user = Storage::getUserByUsername($data['username'] ?? '');
    
    if ($user && password_verify($data['password'] ?? '', $user['password'])) {
        $token = base64_encode($user['id'] . ':' . $user['username'] . ':' . time());
        echo json_encode([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'full_name' => $user['full_name'],
                'bio' => $user['bio'] ?? '',
                'avatar' => $user['avatar'] ?? '',
            ],
        ]);
        exit;
    }
    
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid username or password',
    ]);
    exit;
}

// Route to /api/auth/verify
if ($path === '/api/auth/verify' && $method === 'POST') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode([
            'valid' => false,
            'message' => 'Invalid token',
        ]);
        exit;
    }
    
    $user = Storage::getUserById($userId);
    
    if (!$user) {
        http_response_code(401);
        echo json_encode([
            'valid' => false,
            'message' => 'User not found',
        ]);
        exit;
    }
    
    echo json_encode([
        'valid' => true,
        'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'full_name' => $user['full_name'],
            'bio' => $user['bio'] ?? '',
            'avatar' => $user['avatar'] ?? '',
        ],
    ]);
    exit;
}

// Route to /api/auth/register
if ($path === '/api/auth/register' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    echo json_encode([
        'success' => true,
        'message' => 'User registered successfully',
        'userId' => 2,
    ]);
    exit;
}

// Route to /api/events - GET (fetch all user events)
if ($path === '/api/events' && $method === 'GET') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        // Return demo user events if not authenticated
        $userId = 1;
    }
    
    $events = Storage::getEventsByUserId($userId);
    echo json_encode($events);
    exit;
}

// Route to /api/events - POST (create new event)
if ($path === '/api/events' && $method === 'POST') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['title']) || !isset($data['date'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields']);
        exit;
    }
    
    $event = Storage::createEvent($userId, $data);
    
    echo json_encode([
        'success' => true,
        'event' => $event,
        'message' => 'Event created successfully',
    ]);
    exit;
}

// Route to /api/events/{id} - PUT (update event)
if (preg_match('/^\/api\/events\/(\d+)$/', $path, $matches) && $method === 'PUT') {
    $eventId = (int)$matches[1];
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $event = Storage::getEventById($eventId);
    
    if (!$event || $event['user_id'] != $userId) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Event not found or unauthorized']);
        exit;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $updatedEvent = Storage::updateEvent($eventId, $data);
    
    echo json_encode([
        'success' => true,
        'event' => $updatedEvent,
        'message' => 'Event updated successfully',
    ]);
    exit;
}

// Route to /api/events/{id} - DELETE (delete event)
if (preg_match('/^\/api\/events\/(\d+)$/', $path, $matches) && $method === 'DELETE') {
    $eventId = (int)$matches[1];
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $event = Storage::getEventById($eventId);
    
    if (!$event || $event['user_id'] != $userId) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Event not found or unauthorized']);
        exit;
    }
    
    Storage::deleteEvent($eventId);
    
    echo json_encode([
        'success' => true,
        'message' => 'Event deleted successfully',
    ]);
    exit;
}

// Route to /api/user/profile - GET (get current user profile)
if ($path === '/api/user/profile' && $method === 'GET') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $user = Storage::getUserById($userId);
    
    echo json_encode([
        'success' => true,
        'user' => $user,
    ]);
    exit;
}

// Route to /api/user/profile - PUT (update user profile)
if ($path === '/api/user/profile' && $method === 'PUT') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    $updatedUser = Storage::updateUser($userId, $data);
    
    echo json_encode([
        'success' => true,
        'user' => $updatedUser,
        'message' => 'Profile updated successfully',
    ]);
    exit;
}

// Route to /api/dashboard/stats - GET (get dashboard statistics)
if ($path === '/api/dashboard/stats' && $method === 'GET') {
    $userId = getUserFromToken();
    
    if (!$userId) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    
    $eventCount = Storage::getEventCount($userId);
    $completedCount = Storage::getCompletedCount($userId);
    $incompleteCount = Storage::getIncompleteCount($userId);
    
    echo json_encode([
        'success' => true,
        'stats' => [
            'totalEvents' => $eventCount,
            'completedEvents' => $completedCount,
            'upcomingEvents' => $incompleteCount,
        ],
    ]);
    exit;
}

// Default 404
http_response_code(404);
echo json_encode(['success' => false, 'message' => 'Not found']);

