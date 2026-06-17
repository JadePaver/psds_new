<?php

use App\Models\Item;
use App\Models\Office;
use App\Models\User;

test('operator can view items list', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->get('/operator/items')
        ->assertOk();
});

test('operator can create an item', function () {
    $operator = User::factory()->operator()->create();
    $office   = Office::factory()->create();

    $this->actingAs($operator)
        ->post('/operator/items', [
            'name'                 => 'Office Chair',
            'description'          => 'Ergonomic chair',
            'year'                 => 2024,
            'office_id'            => $office->id,
            'quantity'             => 50,
            'quantity_delivered'   => 10,
            'quantity_requested'   => 5,
            'quantity_distributed' => 3,
        ])->assertRedirect();

    $this->assertDatabaseHas('items', [
        'name'      => 'Office Chair',
        'office_id' => $office->id,
        'quantity'  => 50,
    ]);
});

test('operator can update an item', function () {
    $operator = User::factory()->operator()->create();
    $office   = Office::factory()->create();
    $item     = Item::factory()->create(['office_id' => $office->id, 'created_by' => $operator->id]);

    $this->actingAs($operator)
        ->put("/operator/items/{$item->id}", [
            'name'                 => 'Updated Chair',
            'description'          => null,
            'year'                 => 2025,
            'office_id'            => $office->id,
            'quantity'             => 60,
            'quantity_delivered'   => 15,
            'quantity_requested'   => 8,
            'quantity_distributed' => 6,
        ])->assertRedirect();

    expect($item->fresh()->name)->toBe('Updated Chair')
        ->and($item->fresh()->quantity)->toBe(60);
});

test('operator can delete an item', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id]);

    $this->actingAs($operator)
        ->delete("/operator/items/{$item->id}")
        ->assertRedirect('/operator/items');

    $this->assertModelMissing($item);
});

test('end user cannot create items', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();

    $this->actingAs($user)
        ->post('/operator/items', [
            'name'      => 'Laptop',
            'year'      => 2024,
            'office_id' => $office->id,
            'quantity'  => 10,
            'quantity_delivered'   => 0,
            'quantity_requested'   => 0,
            'quantity_distributed' => 0,
        ])->assertForbidden();
});

test('operator can add delivery supplies quantity to an item', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id, 'quantity_delivered' => 10]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/add-delivery-quantity", [
            'quantity_to_add' => 5,
            'supplier_name'   => 'Acme Corp',
            'delivery_date'   => '2026-06-01',
        ])
        ->assertRedirect('/operator/items');

    expect($item->fresh()->quantity_delivered)->toBe(15);

    $delivery = \App\Models\ItemDelivery::where('item_id', $item->id)->first();
    expect($delivery)->not->toBeNull();
    expect($delivery->quantity)->toBe(5);
    expect($delivery->supplier_name)->toBe('Acme Corp');
    expect($delivery->delivery_date->format('Y-m-d'))->toBe('2026-06-01');
    expect($delivery->recorded_by)->toBe($operator->id);
});

test('operator cannot add delivery quantity without supplier name and date', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/add-delivery-quantity", ['quantity_to_add' => 5])
        ->assertSessionHasErrors(['supplier_name', 'delivery_date']);
});

test('operator cannot add zero or negative delivery quantity', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id, 'quantity_delivered' => 10]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/add-delivery-quantity", [
            'quantity_to_add' => 0,
            'supplier_name'   => 'Acme Corp',
            'delivery_date'   => '2026-06-01',
        ])
        ->assertSessionHasErrors(['quantity_to_add']);
});

test('end user cannot add delivery supplies quantity', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    $item   = Item::factory()->create(['quantity_delivered' => 10]);

    $this->actingAs($user)
        ->patch("/operator/items/{$item->id}/add-delivery-quantity", [
            'quantity_to_add' => 5,
            'supplier_name'   => 'Acme Corp',
            'delivery_date'   => '2026-06-01',
        ])
        ->assertForbidden();
});

test('operator can dispense item without end user request', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id, 'quantity_distributed' => 2]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/dispense", [
            'quantity' => 3,
            'notes'    => 'Dispensed for office use without request.',
        ])
        ->assertRedirect('/operator/items');

    expect($item->fresh()->quantity_distributed)->toBe(5);
});

test('operator can dispense item without notes', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id, 'quantity_distributed' => 0]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/dispense", ['quantity' => 1])
        ->assertRedirect('/operator/items');

    expect($item->fresh()->quantity_distributed)->toBe(1);
});

test('operator cannot dispense zero or negative quantity', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create(['created_by' => $operator->id]);

    $this->actingAs($operator)
        ->patch("/operator/items/{$item->id}/dispense", ['quantity' => 0])
        ->assertSessionHasErrors(['quantity']);
});

test('end user cannot dispense items', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    $item   = Item::factory()->create(['quantity_distributed' => 0]);

    $this->actingAs($user)
        ->patch("/operator/items/{$item->id}/dispense", ['quantity' => 1])
        ->assertForbidden();
});

test('operator item creation fails with invalid data', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->post('/operator/items', [
            'name'      => '',
            'year'      => 1999,
            'office_id' => 9999,
            'quantity'  => -1,
            'quantity_delivered'   => 0,
            'quantity_requested'   => 0,
            'quantity_distributed' => 0,
        ])->assertSessionHasErrors(['name', 'year', 'office_id', 'quantity']);
});
