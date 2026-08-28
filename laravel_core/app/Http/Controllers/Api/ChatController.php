<?php

namespace App\Http\Controllers\Api;

use App\Models\ChatMessage;
use App\Models\ChatSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

/**
 * Chat is fully POLLING-based (AJAX long/short interval from the frontend).
 * No WebSockets — required by InfinityFree hosting constraints.
 */
class ChatController extends ApiController
{
    /**
     * CUSTOMER: open (or reuse) a chat session, optionally bound to an order.
     */
    public function open(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $v = Validator::make($request->all(), [
            'order_id' => ['nullable', 'exists:orders,id'],
            'subject' => ['nullable', 'string', 'max:191'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $user = $request->user();
        $orderId = $request->order_id;

        // Reuse the most recent open/taken session for this order (or general).
        $session = ChatSession::where('user_id', $user->id)
            ->when($orderId, fn ($q) => $q->where('order_id', $orderId), fn ($q) => $q->whereNull('order_id'))
            ->whereIn('status', [ChatSession::STATUS_OPEN, ChatSession::STATUS_TAKEN])
            ->latest()
            ->first();

        if (! $session) {
            $session = ChatSession::create([
                'user_id' => $user->id,
                'order_id' => $orderId,
                'status' => ChatSession::STATUS_OPEN,
                'subject' => $request->subject,
                'last_message_at' => now(),
            ]);

            // greeting system message
            ChatMessage::create([
                'chat_session_id' => $session->id,
                'sender_type' => ChatMessage::SENDER_SYSTEM,
                'message' => 'Welcome to Shrabon\'s WebDev Work-Shop! How can we help?',
                'message_bn' => 'শ্রাবণের ওয়েব ডেভ ওয়ার্ক-শপে স্বাগতম! কীভাবে সাহায্য করতে পারি?',
            ]);
        }

        return response()->json(['session' => $this->sessionShape($session)]);
    }

    /**
     * CUSTOMER: fetch messages (polling). `after=ISO8601` returns only new ones.
     * Marks admin-messages as read for this customer.
     */
    public function messages(Request $request, int $sessionId): JsonResponse
    {
        $this->resolveLocale();

        $session = $this->customerSession($request, $sessionId);

        $query = ChatMessage::where('chat_session_id', $session->id)->orderBy('id');

        if ($request->filled('after')) {
            $query->where('created_at', '>', $request->after);
        }

        $messages = $query->limit(200)->get()->map(fn (ChatMessage $m) => $this->messageShape($m));

        // Mark admin/system messages as read by the customer
        ChatMessage::where('chat_session_id', $session->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'messages' => $messages,
            'session' => $this->sessionShape($session->refresh()),
        ]);
    }

    /**
     * CUSTOMER: send a text message.
     */
    public function send(Request $request, int $sessionId): JsonResponse
    {
        $this->resolveLocale();

        $session = $this->customerSession($request, $sessionId);

        $v = Validator::make($request->all(), [
            'message' => ['required', 'string', 'max:4000'],
            'message_bn' => ['nullable', 'string', 'max:4000'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $msg = ChatMessage::create([
            'chat_session_id' => $session->id,
            'user_id' => $request->user()->id,
            'sender_type' => ChatMessage::SENDER_CUSTOMER,
            'message' => $request->message,
            'message_bn' => $request->message_bn,
            'type' => 'text',
        ]);

        $session->update(['last_message_at' => now()]);

        return response()->json(['message' => $this->messageShape($msg)], 201);
    }

    /**
     * CUSTOMER: close their session.
     */
    public function close(Request $request, int $sessionId): JsonResponse
    {
        $session = $this->customerSession($request, $sessionId);
        $session->update(['status' => ChatSession::STATUS_CLOSED]);

        return response()->json(['message' => 'Session closed.']);
    }

    /* ============================ ADMIN ============================ */

    /** ADMIN: list all chat sessions with unread counts. */
    public function adminIndex(Request $request): JsonResponse
    {
        $sessions = ChatSession::with('user:id,name,email')
            ->orderByRaw('CASE status WHEN "taken" THEN 0 WHEN "open" THEN 1 ELSE 2 END')
            ->orderByDesc('last_message_at')
            ->get()
            ->map(fn (ChatSession $s) => [
                'id' => $s->id,
                'user' => $s->user,
                'status' => $s->status,
                'subject' => $s->subject,
                'last_message_at' => $s->last_message_at?->toISOString(),
                'unread' => ChatMessage::where('chat_session_id', $s->id)
                    ->where('sender_type', ChatMessage::SENDER_CUSTOMER)
                    ->where('is_admin_read', false)
                    ->count(),
            ]);

        return response()->json(['sessions' => $sessions]);
    }

    /**
     * ADMIN: take over an open chat session (Chat Takeover).
     */
    public function takeover(Request $request, int $sessionId): JsonResponse
    {
        $session = ChatSession::findOrFail($sessionId);
        $session->update([
            'admin_id' => $request->user()->id,
            'status' => ChatSession::STATUS_TAKEN,
        ]);

        return response()->json(['session' => $this->sessionShape($session->refresh()), 'message' => 'Chat taken over.']);
    }

    /**
     * ADMIN: fetch messages for a session (polling). `after=ISO8601` returns
     * only new ones AND the admin side marks customer msgs read.
     */
    public function adminMessages(Request $request, int $sessionId): JsonResponse
    {
        $session = ChatSession::findOrFail($sessionId);

        $query = ChatMessage::where('chat_session_id', $session->id)->orderBy('id');

        if ($request->filled('after')) {
            $query->where('created_at', '>', $request->after);
        }

        $messages = $query->limit(200)->get()->map(fn (ChatMessage $m) => $this->messageShape($m));

        ChatMessage::where('chat_session_id', $session->id)
            ->where('sender_type', ChatMessage::SENDER_CUSTOMER)
            ->where('is_admin_read', false)
            ->update(['is_admin_read' => true]);

        return response()->json([
            'messages' => $messages,
            'session' => $this->sessionShape($session->refresh()),
        ]);
    }

    /** ADMIN: reply as admin. */
    public function adminSend(Request $request, int $sessionId): JsonResponse
    {
        $session = ChatSession::findOrFail($sessionId);

        $v = Validator::make($request->all(), [
            'message' => ['required', 'string', 'max:4000'],
            'message_bn' => ['nullable', 'string', 'max:4000'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $msg = ChatMessage::create([
            'chat_session_id' => $session->id,
            'user_id' => $request->user()->id,
            'sender_type' => ChatMessage::SENDER_ADMIN,
            'message' => $request->message,
            'message_bn' => $request->message_bn,
        ]);

        $session->update([
            'admin_id' => $request->user()->id,
            'status' => ChatSession::STATUS_TAKEN,
            'last_message_at' => now(),
        ]);

        return response()->json(['message' => $this->messageShape($msg)], 201);
    }

    /** ADMIN: close a session. */
    public function adminClose(int $sessionId): JsonResponse
    {
        ChatSession::findOrFail($sessionId)->update(['status' => ChatSession::STATUS_CLOSED]);

        return response()->json(['message' => 'Session closed.']);
    }

    private function customerSession(Request $request, int $sessionId): ChatSession
    {
        $session = ChatSession::findOrFail($sessionId);
        if ($session->user_id !== $request->user()->id) {
            abort(403, 'Forbidden');
        }

        return $session;
    }

    private function sessionShape(ChatSession $s): array
    {
        $bn = $this->locale === 'bn';

        return [
            'id' => $s->id,
            'order_id' => $s->order_id,
            'status' => $s->status,
            'subject' => $bn && $s->subject_bn ? $s->subject_bn : $s->subject,
            'admin_taken' => (bool) $s->admin_id,
            'last_message_at' => $s->last_message_at?->toISOString(),
        ];
    }

    private function messageShape(ChatMessage $m): array
    {
        $bn = $this->locale === 'bn';

        return [
            'id' => $m->id,
            'sender_type' => $m->sender_type,
            'message' => $bn && $m->message_bn ? $m->message_bn : $m->message,
            'message_en' => $m->message,
            'message_bn' => $m->message_bn,
            'type' => $m->type,
            'is_read' => $m->is_read,
            'created_at' => $m->created_at?->toISOString(),
        ];
    }
}
