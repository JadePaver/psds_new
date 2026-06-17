<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Events\MessagesDelivered;
use App\Events\MessagesRead;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\MessageReceipt;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ChatController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();

        return Inertia::render('chat/index', [
            'conversations' => $this->getConversationList($user),
            'users'         => User::where('id', '!=', $user->id)->orderBy('name')->get(['id', 'name', 'role']),
        ]);
    }

    public function show(Conversation $conversation): Response
    {
        $user = auth()->user();

        abort_unless(
            $conversation->participants()->where('user_id', $user->id)->exists(),
            403
        );

        $other = $conversation->participants()
            ->where('user_id', '!=', $user->id)
            ->first();

        $messages = $conversation->messages()
            ->with(['sender', 'receipts'])
            ->oldest()
            ->get()
            ->map(fn ($msg) => $this->formatMessage($msg));

        $this->performMarkDelivered($conversation, $user->id);

        return Inertia::render('chat/show', [
            'conversations' => $this->getConversationList($user),
            'users'         => User::where('id', '!=', $user->id)->orderBy('name')->get(['id', 'name', 'role']),
            'conversation'  => [
                'id'         => $conversation->id,
                'other_user' => $other ? ['id' => $other->id, 'name' => $other->name] : null,
            ],
            'messages'      => $messages,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'conversation_id' => 'required|exists:conversations,id',
            'body'            => 'required|string|max:5000',
        ]);

        $user         = auth()->user();
        $conversation = Conversation::findOrFail($request->conversation_id);

        abort_unless($conversation->participants()->where('user_id', $user->id)->exists(), 403);

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id'       => $user->id,
            'body'            => $request->body,
        ]);

        foreach ($conversation->participants()->where('user_id', '!=', $user->id)->pluck('users.id') as $recipientId) {
            MessageReceipt::create([
                'message_id'   => $message->id,
                'user_id'      => $recipientId,
                'delivered_at' => null,
                'seen_at'      => null,
            ]);
        }

        $message->load(['sender', 'receipts']);
        broadcast(new MessageSent($message));

        return response()->json(['message' => $this->formatMessage($message)]);
    }

    public function openConversation(Request $request): RedirectResponse
    {
        $request->validate(['target_user_id' => 'required|exists:users,id']);

        $conversation = Conversation::findOrCreateBetween(
            auth()->id(),
            (int) $request->target_user_id
        );

        return redirect()->route('chat.show', $conversation);
    }

    public function markRead(Conversation $conversation): JsonResponse
    {
        $user = auth()->user();

        abort_unless($conversation->participants()->where('user_id', $user->id)->exists(), 403);

        $unseenIds = $conversation->messages()
            ->where('sender_id', '!=', $user->id)
            ->whereHas('receipts', fn ($q) => $q->where('user_id', $user->id)->whereNull('seen_at'))
            ->pluck('id')
            ->toArray();

        if (! empty($unseenIds)) {
            MessageReceipt::whereIn('message_id', $unseenIds)
                ->where('user_id', $user->id)
                ->update(['seen_at' => now(), 'delivered_at' => now()]);

            $conversation->participants()
                ->updateExistingPivot($user->id, ['last_read_at' => now()]);

            broadcast(new MessagesRead($conversation->id, $user->id, $unseenIds));
        }

        return response()->json(['ok' => true, 'seen_count' => count($unseenIds)]);
    }

    private function performMarkDelivered(Conversation $conversation, int $userId): void
    {
        $undeliveredIds = MessageReceipt::whereIn(
            'message_id',
            $conversation->messages()->where('sender_id', '!=', $userId)->pluck('id')
        )
            ->where('user_id', $userId)
            ->whereNull('delivered_at')
            ->pluck('message_id')
            ->toArray();

        if (! empty($undeliveredIds)) {
            MessageReceipt::whereIn('message_id', $undeliveredIds)
                ->where('user_id', $userId)
                ->update(['delivered_at' => now()]);

            broadcast(new MessagesDelivered($conversation->id, $userId, $undeliveredIds));
        }
    }

    private function getConversationList(User $user): \Illuminate\Support\Collection
    {
        return $user->conversations()
            ->with(['participants', 'messages' => fn ($q) => $q->latest()->limit(1)])
            ->get()
            ->map(function ($conv) use ($user) {
                $other  = $conv->getOtherParticipant($user->id);
                $latest = $conv->messages->first();

                $unread = $conv->messages()
                    ->where('sender_id', '!=', $user->id)
                    ->where(function ($q) use ($user) {
                        $q->whereDoesntHave('receipts', fn ($r) => $r->where('user_id', $user->id))
                          ->orWhereHas('receipts', fn ($r) => $r->where('user_id', $user->id)->whereNull('seen_at'));
                    })
                    ->count();

                return [
                    'id'           => $conv->id,
                    'other_user'   => $other ? ['id' => $other->id, 'name' => $other->name] : null,
                    'last_message' => $latest ? [
                        'body'       => $latest->body,
                        'sender_id'  => $latest->sender_id,
                        'created_at' => $latest->created_at->toISOString(),
                    ] : null,
                    'unread_count' => $unread,
                ];
            })
            ->sortByDesc(fn ($c) => $c['last_message']['created_at'] ?? '')
            ->values();
    }

    private function formatMessage(Message $msg): array
    {
        return [
            'id'              => $msg->id,
            'conversation_id' => $msg->conversation_id,
            'sender_id'       => $msg->sender_id,
            'body'            => $msg->body,
            'created_at'      => $msg->created_at->toISOString(),
            'sender'          => ['id' => $msg->sender->id, 'name' => $msg->sender->name],
            'receipts'        => $msg->receipts->map(fn ($r) => [
                'user_id'      => $r->user_id,
                'delivered_at' => $r->delivered_at?->toISOString(),
                'seen_at'      => $r->seen_at?->toISOString(),
            ])->values()->toArray(),
        ];
    }
}
