<?php

namespace App\Http\Controllers\Api;

use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VerificationController extends ApiController
{
    public function __construct(private OtpService $otp)
    {
    }

    /**
     * Resend an OTP for the chosen verification channel.
     */
    public function requestOtp(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $validator = Validator::make($request->all(), [
            'channel' => ['required', 'in:email,whatsapp'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $channel = $request->channel;
        $otp = $this->otp->generate($user, $channel);
        $delivery = $this->otp->deliver($otp, true);

        return response()->json([
            'message' => $channel === 'email'
                ? 'Verification code sent to your email.'
                : 'Manual code generated. Send it to our WhatsApp to get verified.',
            'channel' => $channel,
            'manual' => $delivery['manual'] ?? false,
            'code' => $delivery['code'] ?? null,
        ]);
    }

    /**
     * Automatically verify an email OTP. The user enters the code received
     * by email; we confirm it synchronously and mark the account verified.
     */
    public function verifyEmailOtp(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $validator = Validator::make($request->all(), [
            'code' => ['required', 'string', 'max:10'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $otp = $this->otp->verify($user, 'email', $request->code);

        if (! $otp) {
            return response()->json([
                'message' => $this->localized(
                    'Invalid or expired code.',
                    'কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে।'
                ),
            ], 422);
        }

        $otp->update(['is_used' => true]);
        $user->update([
            'is_verified' => true,
            'verification_method' => 'email',
            'email_verified_at' => now(),
        ]);

        return response()->json([
            'message' => 'Account verified successfully! 🎉',
            'user' => $user->refresh(),
        ]);
    }

    /**
     * WhatsApp "Manual Free" OTP flow — the user tells us the code they are
     * about to send to our WhatsApp. We record ownership evidence. Actual
     * approval (green badge) is granted by the admin after confirming receipt,
     * via the admin "Manual Verification bypass" endpoint.
     */
    public function submitWhatsappOtp(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $validator = Validator::make($request->all(), [
            'code' => ['required', 'string', 'max:10'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $otp = $this->otp->verify($user, 'whatsapp', $request->code);

        if (! $otp) {
            return response()->json(['message' => 'Invalid or expired code.'], 422);
        }

        // Mark code used but leave is_verified=false — awaits admin approval.
        $otp->update(['is_used' => true]);

        return response()->json([
            'message' => $this->localized(
                'Code submitted! An admin will confirm it on WhatsApp to finalize your badge.',
                'কোড জমা হয়েছে! অ্যাডমিন আপনার ব্যাজ নিশ্চিত করবেন।'
            ),
            'pending_admin_approval' => true,
        ]);
    }

    /**
     * ADMIN: list users pending WhatsApp manual verification.
     */
    public function pendingVerifications(Request $request): JsonResponse
    {
        $pending = \App\Models\User::where('verification_method', 'whatsapp')
            ->where('is_verified', false)
            ->withCount('orders')
            ->orderByDesc('created_at')
            ->get(['id', 'name', 'email', 'phone', 'created_at']);

        return response()->json(['pending' => $pending]);
    }

    /**
     * ADMIN: Manual verification bypass — grants the green verified badge to a
     * user after the admin confirms the WhatsApp code was received.
     */
    public function manualVerify(Request $request, int $userId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'verified' => ['required', 'boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = \App\Models\User::findOrFail($userId);

        if ($request->boolean('verified')) {
            $user->update([
                'is_verified' => true,
                'verification_method' => $user->verification_method ?: 'whatsapp',
            ]);
            return response()->json(['message' => 'User verified (green badge granted).', 'user' => $user]);
        }

        $user->update(['is_verified' => false]);
        return response()->json(['message' => 'Verification skipped/revoked.', 'user' => $user]);
    }
}
