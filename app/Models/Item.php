<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'year',
        'office_id',
        'quantity',
        'quantity_delivered',
        'quantity_requested',
        'quantity_distributed',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'year'                  => 'integer',
            'quantity'              => 'integer',
            'quantity_delivered'    => 'integer',
            'quantity_requested'    => 'integer',
            'quantity_distributed'  => 'integer',
        ];
    }

    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function requests(): HasMany
    {
        return $this->hasMany(ItemRequest::class);
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(ItemDelivery::class);
    }
}
