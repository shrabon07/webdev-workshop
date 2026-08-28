<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Sanctum routes are mounted at /sanctum/csrf-cookie. All JSON endpoints
| hang off /api. All routes are authenticated with Sanctum tokens except the
| public service catalogue + auth register/login.
|
*/

// ---------- PUBLIC ----------
Route::get('services', [ServiceController::class, 'index']);
Route::get('services/categories', [ServiceController::class, 'categories']);
Route::get('services/{slug}', [ServiceController::class, 'show']);

Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);

// ---------- AUTHENTICATED (any user) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::put('auth/profile', [AuthController::class, 'updateProfile']);

    // Verification (email OTP auto, whatsapp manual)
    Route::post('verify/request', [VerificationController::class, 'requestOtp']);
    Route::post('verify/email', [VerificationController::class, 'verifyEmailOtp']);
    Route::post('verify/whatsapp', [VerificationController::class, 'submitWhatsappOtp']);

    // Orders
    Route::get('orders', [OrderController::class, 'index']);
    Route::get('orders/{order}', [OrderController::class, 'show']);
    Route::post('orders', [OrderController::class, 'store']);

    // Chat (customer side) — polling
    Route::post('chat/open', [ChatController::class, 'open']);
    Route::get('chat/{sessionId}/messages', [ChatController::class, 'messages']);
    Route::post('chat/{sessionId}/send', [ChatController::class, 'send']);
    Route::post('chat/{sessionId}/close', [ChatController::class, 'close']);

    // Dashboard
    Route::get('dashboard/customer', [DashboardController::class, 'customer']);

    // Admin
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'admin']);

        // Bilingual service CRUD
        Route::get('services', [ServiceController::class, 'adminIndex']);
        Route::post('services', [ServiceController::class, 'store']);
        Route::put('services/{id}', [ServiceController::class, 'update']);
        Route::delete('services/{id}', [ServiceController::class, 'destroy']);

        // Orders
        Route::get('orders', [OrderController::class, 'adminIndex']);
        Route::put('orders/{id}/status', [OrderController::class, 'adminUpdateStatus']);

        // Verification (manual WhatsApp approval + bypass)
        Route::get('verifications/pending', [VerificationController::class, 'pendingVerifications']);
        Route::put('verifications/{userId}/manual', [VerificationController::class, 'manualVerify']);

        // Chat takeover + admin panel
        Route::get('chat/sessions', [ChatController::class, 'adminIndex']);
        Route::post('chat/{sessionId}/takeover', [ChatController::class, 'takeover']);
        Route::get('chat/{sessionId}/messages', [ChatController::class, 'adminMessages']);
        Route::post('chat/{sessionId}/admin-send', [ChatController::class, 'adminSend']);
        Route::post('chat/{sessionId}/close', [ChatController::class, 'adminClose']);
    });
});
