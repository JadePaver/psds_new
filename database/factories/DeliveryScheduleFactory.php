<?php

namespace Database\Factories;

use App\Enums\DeliveryStatus;
use App\Models\ItemRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\DeliverySchedule>
 */
class DeliveryScheduleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'item_request_id' => ItemRequest::factory()->approved(),
            'operator_id'     => User::factory()->operator(),
            'scheduled_date'  => fake()->dateTimeBetween('now', '+30 days')->format('Y-m-d'),
            'delivered_at'    => null,
            'status'          => DeliveryStatus::Scheduled,
            'notes'           => fake()->optional()->sentence(),
        ];
    }
}
