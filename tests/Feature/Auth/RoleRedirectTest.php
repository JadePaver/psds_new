<?php

use App\Models\Office;
use App\Models\User;

test('operator is redirected to operator dashboard after login', function () {
    $operator = User::factory()->operator()->create();

    $this->post('/login', [
        'username' => $operator->username,
        'password' => 'password',
    ])->assertRedirect('/operator/dashboard');
});

test('end user is redirected to user dashboard after login', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();

    $this->post('/login', [
        'username' => $user->username,
        'password' => 'password',
    ])->assertRedirect('/dashboard');
});

test('operator visiting /dashboard is redirected to operator dashboard', function () {
    $operator = User::factory()->operator()->create();

    $this->actingAs($operator)
        ->get('/dashboard')
        ->assertRedirect('/operator/dashboard');
});

test('end user cannot access operator routes', function () {
    $office = Office::factory()->create();
    $user   = User::factory()->endUser($office->id)->create();

    $this->actingAs($user)
        ->get('/operator/dashboard')
        ->assertForbidden();
});

test('guests are redirected to login from protected routes', function () {
    $this->get('/dashboard')->assertRedirect('/login');
    $this->get('/operator/dashboard')->assertRedirect('/login');
    $this->get('/my/items')->assertRedirect('/login');
});
