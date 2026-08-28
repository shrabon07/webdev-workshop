<?php

namespace App\Http\Controllers\Api;

use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends ApiController
{
    public function __construct(private OtpService $otp)
    {
    }

    public function register(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:191'],
            'email' => ['required', 'string', 'email', 'max:191', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'preferred_lang' => ['nullable', 'in:en,bn'],
            'verification_method' => ['required', 'in:email,whatsapp'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();
        $data['password'] = Hash::make($data['password']);
        $data['preferred_lang'] = $data['preferred_lang'] ?? $this->locale;
        $data['avatar_color'] = $this->randomColor();

        $user = User::create($data);

        $channel = $data['verification_method'];
        $otp = $this->otp->generate($user, $channel);
        $delivery = $this->otp->deliver($otp, true); // whatsapp manual free always

        $token = $user->createToken('auth')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
            'otp' => $delivery['manual']
                ? ['channel' => $channel, 'manual' => true, 'code' => $delivery['code'] ?? null]
                : ['channel' => $channel],
            'message' => $this->localized(
                'Account created. Verify with the code we sent.',
                'অ্যাকাউন্ট তৈরি হয়েছে। পাঠানো কোড দিয়ে যাচাই করুন।'
            ),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => $this->localized(
                    'Invalid credentials.',
                    'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'
                ),
            ], 401);
        }

        $token = $user->createToken('auth')->plainTextToken;

        return response()->json(['token' => $token, 'user' => $user]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    public function me(Request $request): JsonResponse
    {
        $this->resolveLocale();

        return response()->json(['user' => $request->user()]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => ['sometimes', 'string', 'max:191'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'preferred_lang' => ['sometimes', 'in:en,bn'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user->update($validator->validated());

        return response()->json(['user' => $user, 'message' => 'Profile updated.']);
    }

    private function randomColor(): string
    {
        $colors = ['#22D3EE', '#A78BFA', '#F472B6', '#34D399', '#FBBF24', '#60A5FA'];
        return $colors[array_rand($colors)];
    }
}
