<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\DataStore;

class TokenAuth
{
    public function handle(Request $request, Closure $next)
    {
        $authHeader = $request->header('Authorization');
        
        if (!$authHeader || strpos($authHeader, 'Bearer ') === false) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $token = str_replace('Bearer ', '', $authHeader);
        
        try {
            $parts = explode(':', base64_decode($token));
            
            if (count($parts) < 2) {
                return response()->json(['message' => 'Invalid token format'], 401);
            }

            $userId = $parts[0];
            DataStore::initialize();
            $user = DataStore::findUser($userId);

            if (!$user) {
                return response()->json(['message' => 'User not found'], 401);
            }

            // Store user info in request for later use
            $request->merge(['_user' => $user]);
            $request->setUserResolver(fn() => (object)$user);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Invalid token'], 401);
        }

        return $next($request);
    }
}
