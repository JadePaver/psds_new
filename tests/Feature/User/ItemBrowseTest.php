<?php

use App\Models\Item;
use App\Models\Office;
use App\Models\User;

test('end user can browse items assigned to their office', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    Item::factory()->count(3)->create(['office_id' => $office->id]);

    $this->actingAs($user)
        ->get('/my/items')
        ->assertOk();
});

test('end user can view an item detail from their office', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    $item   = Item::factory()->create(['office_id' => $office->id]);

    $this->actingAs($user)
        ->get("/my/items/{$item->id}")
        ->assertOk();
});

test('end user cannot view an item from a different office', function () {
    $officeA = Office::factory()->create();
    $officeB = Office::factory()->create();
    $user    = User::factory()->endUser($officeA->id)->create();
    $item    = Item::factory()->create(['office_id' => $officeB->id]);

    $this->actingAs($user)
        ->get("/my/items/{$item->id}")
        ->assertForbidden();
});

test('operator can view any item', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create();

    $this->actingAs($operator)
        ->get("/operator/items/{$item->id}")
        ->assertOk();
});
