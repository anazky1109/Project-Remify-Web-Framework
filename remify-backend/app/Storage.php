<?php

/**
 * Simple Storage Class
 * Stores data in JSON files
 */
class Storage {
    private static $dataDir = __DIR__ . '/../storage/data';
    
    public static function init() {
        if (!is_dir(self::$dataDir)) {
            mkdir(self::$dataDir, 0755, true);
        }
        
        // Initialize users file
        if (!file_exists(self::$dataDir . '/users.json')) {
            $users = [
                [
                    'id' => 1,
                    'username' => 'demo',
                    'email' => 'demo@example.com',
                    'password' => password_hash('demo123', PASSWORD_BCRYPT),
                    'full_name' => 'Demo User',
                    'bio' => 'Welcome to Remify!',
                    'avatar' => 'https://via.placeholder.com/150?text=Demo',
                    'created_at' => date('Y-m-d H:i:s'),
                ]
            ];
            file_put_contents(self::$dataDir . '/users.json', json_encode($users, JSON_PRETTY_PRINT));
        }
        
        // Initialize events file
        if (!file_exists(self::$dataDir . '/events.json')) {
            $events = [
                [
                    'id' => 1,
                    'user_id' => 1,
                    'title' => 'Math Study Session',
                    'description' => 'Chapter 5 - Calculus Fundamentals',
                    'date' => '2025-12-20',
                    'time' => '10:00',
                    'priority' => 'high',
                    'created_at' => date('Y-m-d H:i:s'),
                ],
                [
                    'id' => 2,
                    'user_id' => 1,
                    'title' => 'Physics Revision',
                    'description' => 'Mechanics and Forces',
                    'date' => '2025-12-21',
                    'time' => '14:00',
                    'priority' => 'medium',
                    'created_at' => date('Y-m-d H:i:s'),
                ],
            ];
            file_put_contents(self::$dataDir . '/events.json', json_encode($events, JSON_PRETTY_PRINT));
        }
    }
    
    // User methods
    public static function getUserById($id) {
        $users = json_decode(file_get_contents(self::$dataDir . '/users.json'), true);
        foreach ($users as $user) {
            if ($user['id'] == $id) {
                unset($user['password']);
                return $user;
            }
        }
        return null;
    }
    
    public static function getUserByUsername($username) {
        $users = json_decode(file_get_contents(self::$dataDir . '/users.json'), true);
        foreach ($users as $user) {
            if ($user['username'] === $username) {
                return $user;
            }
        }
        return null;
    }
    
    public static function updateUser($id, $data) {
        $users = json_decode(file_get_contents(self::$dataDir . '/users.json'), true);
        foreach ($users as &$user) {
            if ($user['id'] == $id) {
                if (isset($data['full_name'])) $user['full_name'] = $data['full_name'];
                if (isset($data['email'])) $user['email'] = $data['email'];
                if (isset($data['bio'])) $user['bio'] = $data['bio'];
                if (isset($data['avatar'])) $user['avatar'] = $data['avatar'];
                if (isset($data['password'])) $user['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
                $user['updated_at'] = date('Y-m-d H:i:s');
                break;
            }
        }
        file_put_contents(self::$dataDir . '/users.json', json_encode($users, JSON_PRETTY_PRINT));
        $updated = self::getUserById($id);
        return $updated;
    }
    
    // Event methods
    public static function getEventsByUserId($userId) {
        $events = json_decode(file_get_contents(self::$dataDir . '/events.json'), true);
        $userEvents = array_filter($events, function($e) use ($userId) {
            return $e['user_id'] == $userId;
        });
        return array_values($userEvents);
    }
    
    public static function getEventById($id) {
        $events = json_decode(file_get_contents(self::$dataDir . '/events.json'), true);
        foreach ($events as $event) {
            if ($event['id'] == $id) {
                return $event;
            }
        }
        return null;
    }
    
    public static function createEvent($userId, $data) {
        $events = json_decode(file_get_contents(self::$dataDir . '/events.json'), true);
        
        $newId = count($events) > 0 ? max(array_column($events, 'id')) + 1 : 1;
        
        $event = [
            'id' => $newId,
            'user_id' => $userId,
            'title' => $data['title'],
            'description' => $data['description'] ?? '',
            'date' => $data['date'],
            'time' => $data['time'] ?? '00:00',
            'priority' => $data['priority'] ?? 'medium',
            'completed' => $data['completed'] ?? false,
            'created_at' => date('Y-m-d H:i:s'),
        ];
        
        $events[] = $event;
        file_put_contents(self::$dataDir . '/events.json', json_encode($events, JSON_PRETTY_PRINT));
        
        return $event;
    }
    
    public static function updateEvent($id, $data) {
        $events = json_decode(file_get_contents(self::$dataDir . '/events.json'), true);
        
        foreach ($events as &$event) {
            if ($event['id'] == $id) {
                if (isset($data['title'])) $event['title'] = $data['title'];
                if (isset($data['description'])) $event['description'] = $data['description'];
                if (isset($data['date'])) $event['date'] = $data['date'];
                if (isset($data['time'])) $event['time'] = $data['time'];
                if (isset($data['priority'])) $event['priority'] = $data['priority'];
                if (isset($data['completed'])) $event['completed'] = (bool)$data['completed'];
                $event['updated_at'] = date('Y-m-d H:i:s');
                break;
            }
        }
        
        file_put_contents(self::$dataDir . '/events.json', json_encode($events, JSON_PRETTY_PRINT));
        return self::getEventById($id);
    }
    
    public static function deleteEvent($id) {
        $events = json_decode(file_get_contents(self::$dataDir . '/events.json'), true);
        $events = array_filter($events, function($e) use ($id) {
            return $e['id'] != $id;
        });
        file_put_contents(self::$dataDir . '/events.json', json_encode(array_values($events), JSON_PRETTY_PRINT));
        return true;
    }
    
    public static function getEventCount($userId) {
        return count(self::getEventsByUserId($userId));
    }

    public static function getCompletedCount($userId) {
        $events = self::getEventsByUserId($userId);
        return count(array_filter($events, function($e) {
            return $e['completed'] ?? false;
        }));
    }

    public static function getIncompleteCount($userId) {
        $events = self::getEventsByUserId($userId);
        return count(array_filter($events, function($e) {
            return !($e['completed'] ?? false);
        }));
    }
}

// Initialize storage
Storage::init();
