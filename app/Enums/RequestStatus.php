<?php

namespace App\Enums;

enum RequestStatus: string
{
    case Pending   = 'pending';
    case Approved  = 'approved';
    case Rejected  = 'rejected';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match($this) {
            RequestStatus::Pending   => 'Pending',
            RequestStatus::Approved  => 'Approved',
            RequestStatus::Rejected  => 'Rejected',
            RequestStatus::Cancelled => 'Cancelled',
        };
    }
}
