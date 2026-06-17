<?php

namespace App\Policies;

use App\Enums\DeliveryStatus;
use App\Models\DeliverySchedule;
use App\Models\User;

class DeliverySchedulePolicy
{
    public function view(User $user, DeliverySchedule $schedule): bool
    {
        return $user->isOperator()
            || $schedule->itemRequest->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->isOperator();
    }

    public function markDelivered(User $user, DeliverySchedule $schedule): bool
    {
        return $user->isOperator() && $schedule->status === DeliveryStatus::Scheduled;
    }

    public function cancel(User $user, DeliverySchedule $schedule): bool
    {
        return $user->isOperator() && $schedule->status === DeliveryStatus::Scheduled;
    }
}
