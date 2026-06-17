<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class OperatorSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name'      => 'System Admin',
                'password'  => Hash::make('password'),
                'role'      => UserRole::Admin,
                'office_id' => null,
            ]
        );

        User::firstOrCreate(
            ['email' => 'operator@example.com'],
            [
                'name'      => 'System Operator',
                'password'  => Hash::make('password'),
                'role'      => UserRole::Operator,
                'office_id' => null,
            ]
        );
    }
}
