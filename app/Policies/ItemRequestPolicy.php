<?php

namespace App\Policies;

use App\Enums\RequestStatus;
use App\Models\ItemRequest;
use App\Models\User;

class ItemRequestPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, ItemRequest $itemRequest): bool
    {
        return $user->isOperator() || $itemRequest->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->isEndUser();
    }

    public function approve(User $user, ItemRequest $itemRequest): bool
    {
        return $user->isOperator() && $itemRequest->status === RequestStatus::Pending;
    }

    public function reject(User $user, ItemRequest $itemRequest): bool
    {
        return $user->isOperator() && $itemRequest->status === RequestStatus::Pending;
    }

    public function scheduleDelivery(User $user, ItemRequest $itemRequest): bool
    {
        return $user->isOperator() && $itemRequest->status === RequestStatus::Approved;
    }

    public function cancel(User $user, ItemRequest $itemRequest): bool
    {
        return $itemRequest->user_id === $user->id && $itemRequest->status === RequestStatus::Pending;
    }
}
