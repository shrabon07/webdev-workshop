<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'user_id',
        'service_id',
        'order_ref',
        'title',
        'title_bn',
        'package',
        'package_bn',
        'description',
        'description_bn',
        'price',
        'status',
        'payment_status',
        'tracking_updates',
        'delivered_at',
    ];

    protected $casts = [
        'tracking_updates' => 'array',
        'price' => 'decimal:2',
        'delivered_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function chatSession()
    {
        return $this->hasOne(ChatSession::class);
    }

    /** Append a tracking update with timestamp (synchronous timeline tracking). */
    public function pushTrackingUpdate(string $text, ?string $icon = null, ?string $status = null): void
    {
        $updates = (array) $this->tracking_updates ?? [];
        $updates[] = [
            'label' => $text,
            'label_bn' => null,
            'icon' => $icon,
            'at' => now()->toISOString(),
        ];
        $this->tracking_updates = $updates;
        if ($status) {
            $this->status = $status;
        }
        $this->save();
    }

    public function isOwner(int $userId): bool
    {
        return (int) $this->user_id === $userId;
    }
}
