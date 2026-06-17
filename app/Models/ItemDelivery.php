<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ItemDelivery extends Model
{
    /** @use HasFactory<\Database\Factories\ItemDeliveryFactory> */
    use HasFactory;

    protected $fillable = [
        'item_id',
        'recorded_by',
        'quantity',
        'supplier_name',
        'delivery_date',
    ];

    protected function casts(): array
    {
        return [
            'quantity'      => 'integer',
            'delivery_date' => 'date',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
