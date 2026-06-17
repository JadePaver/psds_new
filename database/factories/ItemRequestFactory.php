<?php

namespace Database\Factories;

use App\Enums\RequestStatus;
use App\Models\Item;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ItemRequest>
 */
class ItemRequestFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id'            => User::factory()->endUser(),
            'item_id'            => Item::factory(),
            'quantity_requested' => fake()->numberBetween(1, 10),
            'reason'             => fake()->optional()->sentence(),
            'status'             => RequestStatus::Pending,
            'operator_notes'     => null,
            'reviewed_by'        => null,
            'reviewed_at'        => null,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn () => ['status' => RequestStatus::Approved]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => ['status' => RequestStatus::Rejected]);
    }
}
