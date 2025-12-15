<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DataStore;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // Get user profile
    public function getProfile(Request $request)
    {
        try {
            $userId = $request->attributes->get('user_id');
            
            if (!$userId) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated',
                ], 401);
            }

            DataStore::initialize();
            $user = DataStore::findUser($userId);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found',
                ], 404);
            }

            // Don't return password
            unset($user['password']);

            return response()->json([
                'success' => true,
                'user' => $user,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch profile: ' . $e->getMessage(),
            ], 500);
        }
    }

    // Update user profile
    public function updateProfile(Request $request)
    {
        try {
            $userId = $request->attributes->get('user_id');
            
            if (!$userId) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated',
                ], 401);
            }

            $validated = $request->validate([
                'full_name' => 'nullable|string|max:255',
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:20',
                'location' => 'nullable|string|max:255',
                'bio' => 'nullable|string|max:500',
                'study_goal' => 'nullable|string|max:255',
                'notifications' => 'nullable|boolean',
                'study_reminder' => 'nullable|boolean',
                'reminder_time' => 'nullable|string',
            ]);

            DataStore::initialize();
            $user = DataStore::findUser($userId);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found',
                ], 404);
            }

            // Update user data
            if (isset($validated['full_name'])) {
                $user['full_name'] = $validated['full_name'];
            }
            if (isset($validated['email'])) {
                $user['email'] = $validated['email'];
            }
            if (isset($validated['phone'])) {
                $user['phone'] = $validated['phone'];
            }
            if (isset($validated['location'])) {
                $user['location'] = $validated['location'];
            }
            if (isset($validated['bio'])) {
                $user['bio'] = $validated['bio'];
            }
            if (isset($validated['study_goal'])) {
                $user['study_goal'] = $validated['study_goal'];
            }
            if (isset($validated['notifications'])) {
                $user['notifications'] = $validated['notifications'];
            }
            if (isset($validated['study_reminder'])) {
                $user['study_reminder'] = $validated['study_reminder'];
            }
            if (isset($validated['reminder_time'])) {
                $user['reminder_time'] = $validated['reminder_time'];
            }

            $user['updated_at'] = date('Y-m-d H:i:s');

            // Update in data store
            DataStore::updateUser($userId, $user);

            // Don't return password
            unset($user['password']);

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'user' => $user,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile: ' . $e->getMessage(),
            ], 500);
        }
    }
}
