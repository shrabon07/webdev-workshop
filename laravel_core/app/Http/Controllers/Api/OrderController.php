<?php

namespace App\Http\Controllers\Api;

use App\Models\Order;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class OrderController extends ApiController
{
    /** CUSTOMER: place an order from a service package or a fully custom request. */
    public function store(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $v = Validator::make($request->all(), [
            'service_id' => ['nullable', 'exists:services,id'],
            'title' => ['required', 'string', 'max:191'],
            'package' => ['required', 'string', 'max:191'],
            'description' => ['required', 'string', 'max:4000'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $user = $request->user();
        $data = $v->validated();
        $service = $data['service_id'] ? Service::find($data['service_id']) : null;

        $price = $service ? $service->price : 0;
        $currency = $service?->currency ?? 'BDT';

        $order = $user->orders()->create([
            'service_id' => $service?->id,
            'order_ref' => $this->reference(),
            'title' => $data['title'],
            'title_bn' => $service?->title_bn,
            'package' => $data['package'],
            'package_bn' => null,
            'description' => $data['description'],
            'price' => $price,
            'currency' => $currency,
            'status' => Order::STATUS_PENDING,
            'tracking_updates' => [[
                'label' => 'Order received',
                'icon' => 'inbox',
                'at' => now()->toISOString(),
            ]],
        ]);

        return response()->json([
            'order' => $this->shape($order),
            'message' => $this->localized(
                'Your order has been placed. We will review it shortly.',
                'আপনার অর্ডার গৃহীত হয়েছে। আমরা শীঘ্রই এটি যাচাই করব।'
            ),
        ], 201);
    }

    /** CUSTOMER: list own orders (lightweight) with latest tracking point. */
    public function index(Request $request): JsonResponse
    {
        $this->resolveLocale();

        $orders = $request->user()->orders()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Order $o) => $this->shape($o, false));

        return response()->json(['orders' => $orders]);
    }

    /** CUSTOMER: full order detail incl. full tracking timeline. */
    public function show(Request $request, int $id): JsonResponse
    {
        $this->resolveLocale();

        $order = Order::with('service')->findOrFail($id);

        if (! $order->isOwner($request->user()->id) && ! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return response()->json(['order' => $this->shape($order, true)]);
    }

    /** ADMIN: update order status and optionally push a tracking update. */
    public function adminUpdateStatus(Request $request, int $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        $v = Validator::make($request->all(), [
            'status' => ['required', 'in:pending,approved,in_progress,completed,cancelled'],
            'note' => ['nullable', 'string', 'max:4000'],
            'note_bn' => ['nullable', 'string', 'max:4000'],
        ]);

        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $data = $v->validated();

        $order->update(['status' => $data['status']]);

        if (! empty($data['note']) || ! empty($data['note_bn'])) {
            $order->pushTrackingUpdate($data['note'] ?? $data['note_bn'], 'flag', $data['status']);
        }

        if ($data['status'] === Order::STATUS_COMPLETED && ! $order->delivered_at) {
            $order->update(['delivered_at' => now()]);
        }

        if ($data['status'] === Order::STATUS_CANCELLED) {
            $order->pushTrackingUpdate('Order cancelled', 'x', Order::STATUS_CANCELLED);
        }

        return response()->json([
            'order' => $this->shape($order->refresh(), true),
            'message' => 'Order status updated.',
        ]);
    }

    /** ADMIN: list all orders with filters. */
    public function adminIndex(Request $request): JsonResponse
    {
        $query = Order::with('user:id,name,email')->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json(['orders' => $query->paginate(20)]);
    }

    private function reference(): string
    {
        do {
            $ref = 'SW' . strtoupper(Str::random(8));
        } while (Order::where('order_ref', $ref)->exists());

        return $ref;
    }

    private function shape(Order $o, bool $full = true): array
    {
        $bn = $this->locale === 'bn';

        $base = [
            'id' => $o->id,
            'order_ref' => $o->order_ref,
            'title' => $bn && $o->title_bn ? $o->title_bn : $o->title,
            'package' => $bn && $o->package_bn ? $o->package_bn : $o->package,
            'price' => $o->price,
            'currency' => 'BDT',
            'status' => $o->status,
            'created_at' => $o->created_at?->toISOString(),
        ];

        if (! $full) {
            $base['latest_update'] = (is_array($o->tracking_updates) && count($o->tracking_updates) > 0)
                ? last($o->tracking_updates)
                : null;

            return $base;
        }

        $base['description'] = $bn && $o->description_bn ? $o->description_bn : $o->description;
        $base['tracking_updates'] = $o->tracking_updates ?? [];
        $base['payment_status'] = $o->payment_status;
        $base['delivered_at'] = $o->delivered_at?->toISOString();

        return $base;
    }
}
