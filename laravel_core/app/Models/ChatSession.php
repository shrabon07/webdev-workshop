<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChatSession extends Model
{
    use HasFactory;

    public const STATUS_OPEN = 'open';
    public const STATUS_TAKEN = 'taken';
    public const STATUS_CLOSED = 'closed';

    protected $fillable = [
        'user_id',
        'order_id',
        'admin_id',
        'status',
        'subject',
        'subject_bn',
        'last_message_at',
    ];

    protected $casts = [
        'last_message_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function admin()
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function messages()
    {
        return $this->hasMany(ChatMessage::class);
    }
}
