<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Conversation extends Model
{
    protected $fillable = [];

    public function participants(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withPivot('last_read_at')
            ->withTimestamps();
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function latestMessage(): HasMany
    {
        return $this->hasMany(Message::class)->latest()->limit(1);
    }

    public function getOtherParticipant(int $userId): ?User
    {
        return $this->participants->firstWhere('id', '!=', $userId);
    }

    public static function findOrCreateBetween(int $userAId, int $userBId): self
    {
        $existing = self::whereHas('participants', fn ($q) => $q->where('user_id', $userAId))
            ->whereHas('participants', fn ($q) => $q->where('user_id', $userBId))
            ->first();

        if ($existing) return $existing;

        $conversation = self::create();
        $conversation->participants()->attach([$userAId, $userBId]);

        return $conversation;
    }
}
