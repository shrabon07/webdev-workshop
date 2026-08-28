<?php

namespace App\Http\Controllers\Api;

use App\Models\ChatSession;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends ApiController
{
    /** CUSTOMER dashboard. */
    public function customer(Request $request): JsonResponse
    {
        $user = $request->user();

        $orders = $user->orders()->orderByDesc('created_at')->get();

        return response()->json([
            'dashboard' => [
                'user' => $user,
                'verification' => [
                    'is_verified' => (bool) $user->is_verified,
                    'method' => $user->verification_method,
                ],
                'stats' => [
                    'total' => $orders->count(),
                    'pending' => $orders->where('status', Order::STATUS_PENDING)->count(),
                    'in_progress' => $orders->where('status', Order::STATUS_IN_PROGRESS)->count(),
                    'completed' => $orders->where('status', Order::STATUS_COMPLETED)->count(),
                    'cancelled' => $orders->where('status', Order::STATUS_CANCELLED)->count(),
                ],
                'recent_orders' => $orders->take(5)->values()->map(fn (Order $o) => [
                    'id' => $o->id,
                    'order_ref' => $o->order_ref,
                    'title' => $o->title,
                    'status' => $o->status,
                    'created_at' => $o->created_at?->toISOString(),
                ]),
                'open_chats' => ChatSession::where('user_id', $user->id)
                    ->whereIn('status', ['open', 'taken'])
                    ->count(),
            ],
        ]);
    }

    /** ADMIN dashboard. */
    public function admin(Request $request): JsonResponse
    {
        $orders = Order::all();
        $totalRevenue = Order::where('payment_status', 'paid')->sum('price');

        $unreadSessions = ChatSession::where('status', '!=', 'closed')
            ->where('admin_id', null)
            ->count();

        $pendingVerifications = User::where('verification_method', 'whatsapp')
            ->where('is_verified', false)
            ->count();

        return response()->json([
            'dashboard' => [
                'stats' => [
                    'total_orders' => $orders->count(),
                    'pending' => $orders->where('status', Order::STATUS_PENDING)->count(),
                    'in_progress' => $orders->where('status', Order::STATUS_IN_PROGRESS)->count(),
                    'completed' => $orders->where('status', Order::STATUS_COMPLETED)->count(),
                    'cancelled' => $orders->where('status', Order::STATUS_CANCELLED)->count(),
                    'total_revenue' => (float) $totalRevenue,
                    'unassigned_chats' => $unreadSessions,
                    'pending_verifications' => $pendingVerifications,
                ],
                'recent_orders' => Order::with('user:id,name')
                    ->orderByDesc('created_at')->limit(8)->get()
                    ->map(fn (Order $o) => [
                        'id' => $o->id,
                        'order_ref' => $o->order_ref,
                        'title' => $o->title,
                        'customer' => $o->user?->name,
                        'status' => $o->status,
                        'price' => $o->price,
                        'created_at' => $o->created_at?->toISOString(),
                    ]),
            ],
        ]);
    }
}
