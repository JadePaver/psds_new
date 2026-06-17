<?php

namespace Database\Factories;

use App\Models\Item;
use App\Models\ItemDelivery;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ItemDelivery>
 */
class ItemDeliveryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'item_id'       => Item::factory(),
            'recorded_by'   => User::factory()->operator(),
            'quantity'      => fake()->numberBetween(1, 50),
            'supplier_name' => fake()->company(),
            'delivery_date' => fake()->dateTimeBetween('-1 year', 'now')->format('Y-m-d'),
        ];
    }
}
