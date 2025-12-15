const http = require('http');
const fs = require('fs');
const path = require('path');

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Allow-Credentials': 'true',
    'Content-Type': 'application/json',
};

// Simple in-memory storage
const users = [
    {
        id: 1,
        username: 'demo',
        email: 'demo@example.com',
        password: 'demo123',
        full_name: 'Demo User',
        phone: '+62 812 345 6789',
        location: 'Jakarta, Indonesia',
        bio: 'Welcome to Remify!',
        study_goal: 'master_subject',
        notifications: true,
        study_reminder: true,
        reminder_time: '18:00',
        created_at: new Date().toISOString(),
    }
];

const events = [];

// Helper to get user from token
function getUserFromToken(authHeader) {
    if (!authHeader) return null;
    const token = authHeader.replace('Bearer ', '');
    const userId = parseInt(token);
    return userId > 0 ? userId : null;
}

// Create HTTP server
const server = http.createServer((req, res) => {
    // Add CORS headers to all responses
    Object.keys(corsHeaders).forEach(key => {
        res.setHeader(key, corsHeaders[key]);
    });

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    const url = req.url;
    const method = req.method;

    // Parse body for POST/PUT requests
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        const reqBody = body ? JSON.parse(body) : {};

        // Routes
        
        // GET /api/health
        if (url === '/api/health' && method === 'GET') {
            res.writeHead(200);
            res.end(JSON.stringify({ status: 'OK', message: 'API is running' }));
            return;
        }

        // POST /api/auth/register
        if (url === '/api/auth/register' && method === 'POST') {
            const { username, email, password, full_name } = reqBody;
            
            if (users.find(u => u.username === username)) {
                res.writeHead(422);
                res.end(JSON.stringify({ success: false, message: 'Username already exists' }));
                return;
            }

            const newUser = {
                id: users.length + 1,
                username,
                email,
                password,
                full_name: full_name || username,
                phone: '',
                location: '',
                bio: '',
                study_goal: '',
                notifications: true,
                study_reminder: true,
                reminder_time: '18:00',
                created_at: new Date().toISOString(),
            };
            users.push(newUser);

            res.writeHead(201);
            res.end(JSON.stringify({ success: true, message: 'User registered successfully', userId: newUser.id }));
            return;
        }

        // POST /api/auth/login
        if (url === '/api/auth/login' && method === 'POST') {
            const { username, password } = reqBody;
            const user = users.find(u => u.username === username && u.password === password);

            if (!user) {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'Invalid credentials' }));
                return;
            }

            const token = user.id.toString();
            const userData = { ...user };
            delete userData.password;

            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                token,
                user: userData,
                message: 'Login successful'
            }));
            return;
        }

        // POST /api/auth/verify
        if (url === '/api/auth/verify' && method === 'POST') {
            const userId = getUserFromToken(req.headers.authorization);
            const user = users.find(u => u.id === userId);

            if (!user) {
                res.writeHead(401);
                res.end(JSON.stringify({ valid: false }));
                return;
            }

            const userData = { ...user };
            delete userData.password;

            res.writeHead(200);
            res.end(JSON.stringify({ valid: true, user: userData }));
            return;
        }

        // GET /api/events
        if (url === '/api/events' && method === 'GET') {
            const userId = getUserFromToken(req.headers.authorization);
            const userEvents = events.filter(e => e.user_id === userId);
            res.writeHead(200);
            res.end(JSON.stringify(userEvents));
            return;
        }

        // POST /api/events
        if (url === '/api/events' && method === 'POST') {
            const userId = getUserFromToken(req.headers.authorization);
            if (!userId) {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'Unauthorized' }));
                return;
            }

            const newEvent = {
                id: events.length + 1,
                user_id: userId,
                ...reqBody,
                created_at: new Date().toISOString(),
            };
            events.push(newEvent);

            res.writeHead(201);
            res.end(JSON.stringify({ success: true, event: newEvent }));
            return;
        }

        // PUT /api/events/{id}
        const eventMatch = url.match(/^\/api\/events\/(\d+)$/);
        if (eventMatch && method === 'PUT') {
            const eventId = parseInt(eventMatch[1]);
            const userId = getUserFromToken(req.headers.authorization);
            const eventIndex = events.findIndex(e => e.id === eventId && e.user_id === userId);

            if (eventIndex === -1) {
                res.writeHead(403);
                res.end(JSON.stringify({ success: false, message: 'Event not found' }));
                return;
            }

            events[eventIndex] = { ...events[eventIndex], ...reqBody };
            res.writeHead(200);
            res.end(JSON.stringify({ success: true, event: events[eventIndex] }));
            return;
        }

        // DELETE /api/events/{id}
        if (eventMatch && method === 'DELETE') {
            const eventId = parseInt(eventMatch[1]);
            const userId = getUserFromToken(req.headers.authorization);
            const eventIndex = events.findIndex(e => e.id === eventId && e.user_id === userId);

            if (eventIndex === -1) {
                res.writeHead(403);
                res.end(JSON.stringify({ success: false, message: 'Event not found' }));
                return;
            }

            events.splice(eventIndex, 1);
            res.writeHead(200);
            res.end(JSON.stringify({ success: true }));
            return;
        }

        // GET /api/user/profile
        if (url === '/api/user/profile' && method === 'GET') {
            const userId = getUserFromToken(req.headers.authorization);
            const user = users.find(u => u.id === userId);

            if (!user) {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false }));
                return;
            }

            const userData = { ...user };
            delete userData.password;
            res.writeHead(200);
            res.end(JSON.stringify({ success: true, user: userData }));
            return;
        }

        // PUT /api/user/profile
        if (url === '/api/user/profile' && method === 'PUT') {
            const userId = getUserFromToken(req.headers.authorization);
            console.log('PUT /api/user/profile - userId:', userId, 'auth header:', req.headers.authorization);
            
            if (!userId) {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'Unauthorized - No valid token' }));
                return;
            }

            const userIndex = users.findIndex(u => u.id === userId);

            if (userIndex === -1) {
                res.writeHead(401);
                res.end(JSON.stringify({ success: false, message: 'User not found' }));
                return;
            }

            console.log('Updating user:', reqBody);
            users[userIndex] = { ...users[userIndex], ...reqBody };
            const userData = { ...users[userIndex] };
            delete userData.password;

            res.writeHead(200);
            res.end(JSON.stringify({ success: true, user: userData, message: 'Profile updated successfully' }));
            return;
        }

        // 404
        res.writeHead(404);
        res.end(JSON.stringify({ success: false, message: 'Not found' }));
    });
});

server.listen(8000, 'localhost', () => {
    console.log('API Server running on http://localhost:8000');
});
