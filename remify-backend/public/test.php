<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Simple direct API endpoints for testing
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$query = parse_url($_SERVER['REQUEST_URI'], PHP_URL_QUERY);

// Handle preflight
if ($method === 'OPTIONS') {
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    http_response_code(200);
    exit;
}

// Route to /api/health
if ($path === '/api/health') {
    echo json_encode(['status' => 'OK', 'message' => 'API is working']);
    exit;
}

// Route to /api/auth/login
if ($path === '/api/auth/login' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Check demo user
    if ($data['username'] === 'demo' && $data['password'] === 'demo123') {
        $token = base64_encode('1:demo:' . time());
        echo json_encode([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => 1,
                'username' => 'demo',
                'email' => 'demo@example.com',
                'full_name' => 'Demo User',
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
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $token = str_replace('Bearer ', '', $authHeader);
    
    if (empty($token)) {
        http_response_code(401);
        echo json_encode([
            'valid' => false,
            'message' => 'No token provided',
        ]);
        exit;
    }
    
    // For now, any token is valid
    echo json_encode([
        'valid' => true,
        'user' => [
            'id' => 1,
            'username' => 'demo',
            'email' => 'demo@example.com',
            'full_name' => 'Demo User',
        ],
    ]);
    exit;
}

// Route to /api/events
if ($path === '/api/events' && $method === 'GET') {
    echo json_encode([
        ['id' => 1, 'title' => 'Math Study Session', 'date' => '2025-12-20', 'time' => '10:00'],
        ['id' => 2, 'title' => 'Physics Revision', 'date' => '2025-12-21', 'time' => '14:00'],
    ]);
    exit;
}

// Default 404
http_response_code(404);
echo json_encode(['success' => false, 'message' => 'Not found']);

