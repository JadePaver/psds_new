<?php

use App\Enums\DeliveryStatus;
use App\Enums\RequestStatus;
use App\Models\DeliverySchedule;
use App\Models\ItemRequest;
use App\Models\Office;
use App\Models\User;

test('operator can view all requests', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->get('/operator/requests')
        ->assertOk();
});

test('operator can approve a pending request', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/approve", [
            'operator_notes' => 'Approved — stock confirmed.',
        ])->assertRedirect();

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Approved)
        ->and($itemRequest->fresh()->reviewed_by)->toBe($operator->id)
        ->and($itemRequest->fresh()->operator_notes)->toBe('Approved — stock confirmed.');
});

test('operator can approve and schedule a delivery in one step', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();
    $date        = now()->addDays(3)->toDateString();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/approve", [
            'operator_notes' => 'Approved — stock confirmed.',
            'scheduled_date' => $date,
        ])->assertRedirect();

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Approved);

    $this->assertDatabaseHas('delivery_schedules', [
        'item_request_id' => $itemRequest->id,
        'operator_id'     => $operator->id,
        'status'          => DeliveryStatus::Scheduled->value,
    ]);
    expect($itemRequest->fresh()->deliverySchedule->scheduled_date->toDateString())->toBe($date);
});

test('approving with a past delivery date fails validation and does not approve', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/approve", [
            'scheduled_date' => now()->subDay()->toDateString(),
        ])->assertSessionHasErrors(['scheduled_date']);

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Pending);
    $this->assertDatabaseCount('delivery_schedules', 0);
});

test('operator can schedule a delivery from the requests list for an approved request', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->approved()->create();
    $date        = now()->addDays(2)->toDateString();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/schedule-delivery", [
            'scheduled_date' => $date,
            'notes'          => 'Morning delivery.',
        ])->assertRedirect();

    $this->assertDatabaseHas('delivery_schedules', [
        'item_request_id' => $itemRequest->id,
        'operator_id'     => $operator->id,
        'status'          => DeliveryStatus::Scheduled->value,
        'notes'           => 'Morning delivery.',
    ]);
    expect($itemRequest->fresh()->deliverySchedule->scheduled_date->toDateString())->toBe($date);
});

test('operator cannot schedule a delivery from the list for a pending request', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/schedule-delivery", [
            'scheduled_date' => now()->addDays(2)->toDateString(),
        ])->assertForbidden();
});

test('scheduling a delivery from the list fails when one already exists', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->approved()->create();
    DeliverySchedule::factory()->create([
        'item_request_id' => $itemRequest->id,
        'status'          => DeliveryStatus::Scheduled,
    ]);

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/schedule-delivery", [
            'scheduled_date' => now()->addDays(2)->toDateString(),
        ])->assertStatus(409);

    $this->assertDatabaseCount('delivery_schedules', 1);
});

test('operator can reject a pending request with a note', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/reject", [
            'operator_notes' => 'Item is out of stock.',
        ])->assertRedirect();

    expect($itemRequest->fresh()->status)->toBe(RequestStatus::Rejected);
});

test('operator cannot reject without providing a note', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->patch("/operator/requests/{$itemRequest->id}/reject", [
            'operator_notes' => '',
        ])->assertSessionHasErrors(['operator_notes']);
});

test('end user cannot approve or reject requests', function () {
    $office      = Office::factory()->create();
    $user        = User::factory()->endUser($office->id)->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($user)
        ->patch("/operator/requests/{$itemRequest->id}/approve")
        ->assertForbidden();

    $this->actingAs($user)
        ->patch("/operator/requests/{$itemRequest->id}/reject", ['operator_notes' => 'x'])
        ->assertForbidden();
});
