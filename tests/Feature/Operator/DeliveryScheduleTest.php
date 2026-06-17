<?php

use App\Enums\DeliveryStatus;
use App\Models\DeliverySchedule;
use App\Models\ItemRequest;
use App\Models\Office;
use App\Models\User;

test('operator can schedule a delivery for an approved request', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->approved()->create();

    $this->actingAs($operator)
        ->post("/operator/requests/{$itemRequest->id}/schedule", [
            'scheduled_date' => now()->addDays(3)->toDateString(),
            'notes'          => 'Will deliver in the morning.',
        ])->assertRedirect();

    $this->assertDatabaseHas('delivery_schedules', [
        'item_request_id' => $itemRequest->id,
        'operator_id'     => $operator->id,
        'status'          => DeliveryStatus::Scheduled->value,
    ]);
});

test('operator cannot schedule delivery for a pending request', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->create();

    $this->actingAs($operator)
        ->post("/operator/requests/{$itemRequest->id}/schedule", [
            'scheduled_date' => now()->addDays(3)->toDateString(),
        ])->assertForbidden();
});

test('scheduled date must be today or in the future', function () {
    $operator    = User::factory()->operator()->create();
    $itemRequest = ItemRequest::factory()->approved()->create();

    $this->actingAs($operator)
        ->post("/operator/requests/{$itemRequest->id}/schedule", [
            'scheduled_date' => now()->subDay()->toDateString(),
        ])->assertSessionHasErrors(['scheduled_date']);
});

test('operator can mark a delivery as delivered', function () {
    $operator = User::factory()->operator()->create();
    $schedule = DeliverySchedule::factory()->create([
        'operator_id' => $operator->id,
        'status'      => DeliveryStatus::Scheduled,
    ]);

    $this->actingAs($operator)
        ->patch("/operator/schedules/{$schedule->id}/deliver")
        ->assertRedirect();

    expect($schedule->fresh()->status)->toBe(DeliveryStatus::Delivered)
        ->and($schedule->fresh()->delivered_at)->not->toBeNull();
});

test('operator can cancel a scheduled delivery', function () {
    $operator = User::factory()->operator()->create();
    $schedule = DeliverySchedule::factory()->create([
        'operator_id' => $operator->id,
        'status'      => DeliveryStatus::Scheduled,
    ]);

    $this->actingAs($operator)
        ->patch("/operator/schedules/{$schedule->id}/cancel")
        ->assertRedirect();

    expect($schedule->fresh()->status)->toBe(DeliveryStatus::Cancelled);
});

test('end user cannot manage delivery schedules', function () {
    $office   = Office::factory()->create();
    $user     = User::factory()->endUser($office->id)->create();
    $schedule = DeliverySchedule::factory()->create(['status' => DeliveryStatus::Scheduled]);

    $this->actingAs($user)
        ->patch("/operator/schedules/{$schedule->id}/deliver")
        ->assertForbidden();
});
