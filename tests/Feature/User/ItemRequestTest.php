<?php

use App\Enums\RequestStatus;
use App\Models\Item;
use App\Models\ItemRequest;
use App\Models\Office;
use App\Models\User;

test('end user can submit an item request for their office', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    $item   = Item::factory()->create(['office_id' => $office->id]);

    $this->actingAs($user)
        ->post('/my/requests', [
            'item_id'            => $item->id,
            'quantity_requested' => 3,
            'reason'             => 'Department needs supplies.',
        ])->assertRedirect();

    $this->assertDatabaseHas('item_requests', [
        'user_id'            => $user->id,
        'item_id'            => $item->id,
        'quantity_requested' => 3,
        'status'             => RequestStatus::Pending->value,
    ]);
});

test('end user cannot request an item from another office', function () {
    $officeA = Office::factory()->create();
    $officeB = Office::factory()->create();
    $user    = User::factory()->endUser($officeA->id)->create();
    $item    = Item::factory()->create(['office_id' => $officeB->id]);

    $this->actingAs($user)
        ->post('/my/requests', [
            'item_id'            => $item->id,
            'quantity_requested' => 1,
        ])->assertForbidden();
});

test('end user can view their own request', function () {
    $office      = Office::factory()->create();
    $user        = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create(['user_id' => $user->id]);

    $this->actingAs($user)
        ->get("/my/requests/{$itemRequest->id}")
        ->assertOk();
});

test('end user cannot view another user\'s request', function () {
    $office       = Office::factory()->create();
    $userA        = User::factory()->endUser($office->id)->create();
    $userB        = User::factory()->endUser($office->id)->create();
    $itemRequest  = ItemRequest::factory()->create(['user_id' => $userB->id]);

    $this->actingAs($userA)
        ->get("/my/requests/{$itemRequest->id}")
        ->assertForbidden();
});

test('request requires valid quantity', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();
    $item   = Item::factory()->create(['office_id' => $office->id]);

    $this->actingAs($user)
        ->post('/my/requests', [
            'item_id'            => $item->id,
            'quantity_requested' => 0,
        ])->assertSessionHasErrors(['quantity_requested']);
});

test('end user can cancel their own pending request', function () {
    $office      = Office::factory()->create();
    $user        = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create(['user_id' => $user->id, 'status' => RequestStatus::Pending]);

    $this->actingAs($user)
        ->post("/my/requests/{$itemRequest->id}/cancel", ['remarks' => 'No longer needed.'])
        ->assertRedirect();

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Cancelled)
        ->and($itemRequest->fresh()->cancellation_remarks)->toBe('No longer needed.');
});

test('end user can cancel without remarks', function () {
    $office      = Office::factory()->create();
    $user        = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create(['user_id' => $user->id, 'status' => RequestStatus::Pending]);

    $this->actingAs($user)
        ->post("/my/requests/{$itemRequest->id}/cancel", [])
        ->assertRedirect();

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Cancelled);
});

test('end user cannot cancel an approved request', function () {
    $office      = Office::factory()->create();
    $user        = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create(['user_id' => $user->id, 'status' => RequestStatus::Approved]);

    $this->actingAs($user)
        ->post("/my/requests/{$itemRequest->id}/cancel")
        ->assertForbidden();
});

test('end user cannot cancel another user\'s request', function () {
    $office      = Office::factory()->create();
    $userA       = User::factory()->endUser($office->id)->create();
    $userB       = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create(['user_id' => $userB->id, 'status' => RequestStatus::Pending]);

    $this->actingAs($userA)
        ->post("/my/requests/{$itemRequest->id}/cancel")
        ->assertForbidden();
});

test('operator cannot submit item requests', function () {
    $operator = User::factory()->operator()->create();
    $item     = Item::factory()->create();

    $this->actingAs($operator)
        ->post('/my/requests', [
            'item_id'            => $item->id,
            'quantity_requested' => 1,
        ])->assertForbidden();
});
