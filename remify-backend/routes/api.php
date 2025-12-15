<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\StudyPlanController;
use App\Http\Controllers\Api\ReminderController;
use App\Http\Controllers\Api\UserController;

// Public routes (no auth required)
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/verify', [AuthController::class, 'verify']);
Route::get('/health', function () {
    return response()->json(['status' => 'OK', 'message' => 'Remify Laravel API running']);
});
Route::get('/events', [EventController::class, 'index']);

// Protected routes (require token auth)
Route::middleware('token-auth')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/events', [EventController::class, 'store']);
    Route::put('/events/{event}', [EventController::class, 'update']);
    Route::delete('/events/{event}', [EventController::class, 'destroy']);
    Route::apiResource('study-plans', StudyPlanController::class);
    Route::apiResource('reminders', ReminderController::class);
    
    // User profile routes
    Route::get('/user/profile', [UserController::class, 'getProfile']);
    Route::put('/user/profile', [UserController::class, 'updateProfile']);
});

