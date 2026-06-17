<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin    = 'admin';
    case Operator = 'operator';
    case EndUser  = 'end_user';

    public function label(): string
    {
        return match($this) {
            UserRole::Admin    => 'Admin',
            UserRole::Operator => 'Operator',
            UserRole::EndUser  => 'End User',
        };
    }
}




































































