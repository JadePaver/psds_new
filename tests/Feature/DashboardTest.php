<?php

use App\Models\User;

use App\Models\Office;

test('guests are redirected to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('end user can visit the dashboard', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();

    $this->actingAs($user)->get('/dashboard')->assertOk();
});

test('operator visiting /dashboard is redirected to operator dashboard', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)->get('/dashboard')->assertRedirect('/operator/dashboard');
});