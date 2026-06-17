<?php

use App\Enums\DeliveryStatus;
use App\Models\DeliverySchedule;
use App\Models\Item;
use App\Models\ItemRequest;
use App\Models\Office;
use App\Models\User;

test('operator can view reports page', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->get('/operator/reports')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('operator/reports/index'));
});

test('reports page defaults to today as the date filter', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->get('/operator/reports')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->where('date', now()->toDateString())
        );
});

test('reports page shows scheduled and delivered items on the selected date', function () {
    $operator = User::factory()->operator()->create();
    $today = now()->toDateString();

    $scheduled = DeliverySchedule::factory()->create([
        'scheduled_date' => $today,
        'status' => DeliveryStatus::Scheduled,
    ]);

    $delivered = DeliverySchedule::factory()->create([
        'scheduled_date' => $today,
        'status' => DeliveryStatus::Delivered,
        'delivered_at' => now(),
    ]);

    $this->actingAs($operator)
        ->get('/operator/reports?date='.$today)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->has('schedules', 2)
        );
});

test('reports page excludes items on other dates', function () {
    $operator = User::factory()->operator()->create();
    $today = now()->toDateString();

    DeliverySchedule::factory()->create([
        'scheduled_date' => now()->subDay()->toDateString(),
        'status' => DeliveryStatus::Scheduled,
    ]);

    $this->actingAs($operator)
        ->get('/operator/reports?date='.$today)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->has('schedules', 0)
        );
});

test('reports page excludes cancelled schedules', function () {
    $operator = User::factory()->operator()->create();
    $today = now()->toDateString();

    DeliverySchedule::factory()->create([
        'scheduled_date' => $today,
        'status' => DeliveryStatus::Cancelled,
    ]);

    $this->actingAs($operator)
        ->get('/operator/reports?date='.$today)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->has('schedules', 0)
        );
});

test('reports page can filter by office', function () {
    $operator = User::factory()->operator()->create();
    $officeA = Office::factory()->create();
    $officeB = Office::factory()->create();
    $today = now()->toDateString();

    $itemA = Item::factory()->create(['office_id' => $officeA->id]);
    $itemB = Item::factory()->create(['office_id' => $officeB->id]);

    $requestA = ItemRequest::factory()->approved()->create(['item_id' => $itemA->id]);
    $requestB = ItemRequest::factory()->approved()->create(['item_id' => $itemB->id]);

    $inOfficeA = DeliverySchedule::factory()->create([
        'scheduled_date' => $today,
        'status' => DeliveryStatus::Scheduled,
        'item_request_id' => $requestA->id,
    ]);

    DeliverySchedule::factory()->create([
        'scheduled_date' => $today,
        'status' => DeliveryStatus::Scheduled,
        'item_request_id' => $requestB->id,
    ]);

    $this->actingAs($operator)
        ->get('/operator/reports?date='.$today.'&office_id='.$officeA->id)
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->has('schedules', 1)
            ->where('schedules.0.id', $inOfficeA->id)
        );
});

test('reports page passes offices list to the view', function () {
    $operator = User::factory()->operator()->create();
    Office::factory()->count(3)->create();

    $this->actingAs($operator)
        ->get('/operator/reports')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('operator/reports/index')
            ->has('offices')
        );
});

test('end user cannot access operator reports', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get('/operator/reports')
        ->assertForbidden();
});

test('guest cannot access operator reports', function () {
    $this->get('/operator/reports')
        ->assertRedirect('/login');
});
