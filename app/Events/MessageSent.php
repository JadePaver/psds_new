<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Message $message) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('conversation.' . $this->message->conversation_id),
        ];
    }

    public function broadcastWith(): array
    {
        $this->message->load(['sender', 'receipts']);

        return [
            'message' => [
                'id'              => $this->message->id,
                'conversation_id' => $this->message->conversation_id,
                'sender_id'       => $this->message->sender_id,
                'body'            => $this->message->body,
                'created_at'      => $this->message->created_at->toISOString(),
                'sender'          => [
                    'id'   => $this->message->sender->id,
                    'name' => $this->message->sender->name,
                ],
                'receipts'        => $this->message->receipts->map(fn ($r) => [
                    'user_id'      => $r->user_id,
                    'delivered_at' => $r->delivered_at?->toISOString(),
                    'seen_at'      => $r->seen_at?->toISOString(),
                ])->values()->toArray(),
            ],
        ];
    }
}
