<?php

namespace Database\Factories;

use App\Models\Office;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Item>
 */
class ItemFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name'                  => fake()->words(3, true),
            'description'           => fake()->optional()->sentence(),
            'year'                  => fake()->numberBetween(2020, 2026),
            'office_id'             => Office::factory(),
            'quantity'              => fake()->numberBetween(1, 100),
            'quantity_delivered'    => 0,
            'quantity_requested'    => 0,
            'quantity_distributed'  => 0,
            'created_by'            => User::factory()->operator(),
        ];
    }
}
