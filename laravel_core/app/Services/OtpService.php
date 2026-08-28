<?php

namespace App\Services;

use App\Mail\OtpMail;
use App\Models\OtpCode;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

/**
 * Synchronous OTP service.
 *
 * No queues / cron (InfinityFree constraint). All sending happens inline.
 * Email OTP is delivered via Laravel Mail.
 * WhatsApp is "Manual Free" OTP: we GENERATE the code but DO NOT send it via
 * any paid gateway — the user must send the code to the shop's WhatsApp, the
 * admin then confirms it manually (or the user proves ownership via an
 * already-verified WhatsApp number on record).
 */
class OtpService
{
    public function generate(User $user, string $channel, string $purpose = 'verification'): OtpCode
    {
        $code = (string) random_int(100000, 999999);

        OtpCode::where('user_id', $user->id)
            ->where('channel', $channel)
            ->where('is_used', false)
            ->update(['is_used' => true]);

        return OtpCode::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'phone' => $user->phone,
            'channel' => $channel,
            'code' => $code,
            'purpose' => $purpose,
            'expires_at' => now()->addMinutes(10),
        ]);
    }

    /**
     * Deliver the OTP. For email we mail it. For whatsapp "manual free"
     * mode we simply return the code in the response with a flag telling the
     * frontend to instruct the user to send it via the shop's WhatsApp.
     */
    public function deliver(OtpCode $otp, bool $whatsappManualBypass = false): array
    {
        if ($otp->channel === OtpCode::CHANNEL_EMAIL) {
            Mail::to($otp->email)->send(new OtpMail($otp->code));
            return ['delivered' => true, 'channel' => 'email'];
        }

        if ($whatsappManualBypass) {
            // "Manual Free" mode — the code is shown to the user so they can
            // send it to the shop's WhatsApp; the admin then confirms the
            // green badge manually (no paid SMS gateway used).
            return [
                'delivered' => true,
                'channel' => 'whatsapp',
                'manual' => true,
                'code' => $otp->code,
                'hint' => 'Send this code to the shop WhatsApp to verify.',
            ];
        }

        return ['delivered' => false, 'channel' => 'whatsapp', 'manual' => true];
    }

    public function verify(User $user, string $channel, string $code): OtpCode|null
    {
        $otp = OtpCode::where('user_id', $user->id)
            ->where('channel', $channel)
            ->where('code', $code)
            ->where('is_used', false)
            ->orderByDesc('id')
            ->first();

        if (! $otp || ! $otp->isValid()) {
            return null;
        }

        return $otp;
    }
}
