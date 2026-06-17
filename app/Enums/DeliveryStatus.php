<?php

namespace App\Enums;

enum DeliveryStatus: string
{
    case Scheduled  = 'scheduled';
    case Delivered  = 'delivered';
    case Cancelled  = 'cancelled';

    public function label(): string
    {
        return match($this) {
            DeliveryStatus::Scheduled  => 'Scheduled',
            DeliveryStatus::Delivered  => 'Delivered',
            DeliveryStatus::Cancelled  => 'Cancelled',
        };
    }
}
