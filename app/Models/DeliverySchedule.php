<?php

namespace App\Models;

use App\Enums\DeliveryStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeliverySchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'item_request_id',
        'operator_id',
        'scheduled_date',
        'delivered_at',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'status'         => DeliveryStatus::class,
            'scheduled_date' => 'date',
            'delivered_at'   => 'datetime',
        ];
    }

    public function itemRequest(): BelongsTo
    {
        return $this->belongsTo(ItemRequest::class);
    }

    public function operator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'operator_id');
    }
}
