<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\DataStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // Register user
    public function register(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|min:3',
            'email' => 'required|email',
            'password' => 'required|min:6',
            'full_name' => 'nullable|string',
        ]);

        try {
            DataStore::initialize();
            
            // Check if user already exists
            if (DataStore::findUserByUsername($validated['username'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Username already exists',
                ], 422);
            }

            $userData = [
                'username' => $validated['username'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'full_name' => $validated['full_name'] ?? $validated['username'],
            ];

            $user = DataStore::addUser($userData);

            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'userId' => $user['id'],
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Registration failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    // Login user
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => 'required',
            'password' => 'required',
        ]);

        DataStore::initialize();
        $user = DataStore::findUserByUsername($credentials['username']);

        if (!$user || !Hash::check($credentials['password'], $user['password'])) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid username or password',
            ], 401);
        }

        // Generate a simple token using username and timestamp
        $token = base64_encode($user['id'] . ':' . $user['username'] . ':' . time());

        return response()->json([
            'success' => true,
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'full_name' => $user['full_name'],
            ],
            'message' => 'Login successful',
        ]);
    }

    // Logout user
    public function logout(Request $request)
    {
        // Token-based auth doesn't need explicit logout,
        // but we can return a success response
        return response()->json([
            'success' => true,
            'message' => 'Logout successful',
        ]);
    }

    // Verify token
    public function verify(Request $request)
    {
        // Check if token is valid by extracting user ID
        $authHeader = $request->header('Authorization');
        if (!$authHeader || strpos($authHeader, 'Bearer ') === false) {
            return response()->json([
                'valid' => false,
                'message' => 'Invalid token',
            ], 401);
        }

        $token = str_replace('Bearer ', '', $authHeader);
        $parts = explode(':', base64_decode($token));
        
        if (count($parts) < 2) {
            return response()->json([
                'valid' => false,
                'message' => 'Invalid token format',
            ], 401);
        }

        $userId = $parts[0];
        DataStore::initialize();
        $user = DataStore::findUser($userId);

        if (!$user) {
            return response()->json([
                'valid' => false,
                'message' => 'User not found',
            ], 401);
        }

        return response()->json([
            'valid' => true,
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'full_name' => $user['full_name'],
            ],
        ]);
    }
}
