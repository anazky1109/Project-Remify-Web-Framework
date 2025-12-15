<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DataStore
{
    private static $users = [];
    private static $events = [];
    private static $studyPlans = [];
    private static $reminders = [];
    private static $initialized = false;

    public static function initialize()
    {
        if (!self::$initialized) {
            $now = date('Y-m-d H:i:s');
            self::$users = [
                [
                    'id' => 1,
                    'username' => 'demo',
                    'email' => 'demo@example.com',
                    'password' => '$2y$10$hM8VxV4pKVXvBLG6DQ4Sku4JzDqzXVU9cLbpwAE1Jz9XZEqn9Ky1K', // demo123
                    'full_name' => 'Demo User',
                    'created_at' => $now,
                ],
            ];
            self::$initialized = true;
        }
    }

    public static function getUsers()
    {
        self::initialize();
        return self::$users;
    }

    public static function findUser($id)
    {
        self::initialize();
        foreach (self::$users as $user) {
            if ($user['id'] == $id) {
                return $user;
            }
        }
        return null;
    }

    public static function findUserByUsername($username)
    {
        self::initialize();
        foreach (self::$users as $user) {
            if ($user['username'] == $username) {
                return $user;
            }
        }
        return null;
    }

    public static function addUser($data)
    {
        self::initialize();
        $id = count(self::$users) + 1;
        $data['id'] = $id;
        $data['created_at'] = date('Y-m-d H:i:s');
        self::$users[] = $data;
        return $data;
    }

    public static function updateUser($id, $data)
    {
        self::initialize();
        foreach (self::$users as &$user) {
            if ($user['id'] == $id) {
                $user = array_merge($user, $data);
                return $user;
            }
        }
        return null;
    }
}
