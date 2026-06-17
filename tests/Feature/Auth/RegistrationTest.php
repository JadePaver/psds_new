<?php

use App\Models\Office;
use App\Models\User;

test('registration screen can be rendered', function () {
    $response = $this->get('/register');

    $response->assertStatus(200);
});

test('new users can register and are redirected to login pending activation', function () {
    $office = Office::factory()->create();

    $response = $this->post('/register', [
        'name'                  => 'Test User',
        'username'              => 'test_user',
        'email'                 => 'test@example.com',
        'password'              => 'password',
        'password_confirmation' => 'password',
        'office_id'             => $office->id,
    ]);

    $this->assertGuest();
    $response->assertRedirect(route('login'));

    $user = User::where('username', 'test_user')->first();
    expect($user)->not->toBeNull();
    expect($user->is_active)->toBeFalse();
});

test('registration requires unique username', function () {
    $office = Office::factory()->create();
    User::factory()->create(['username' => 'taken_user']);

    $response = $this->post('/register', [
        'name'                  => 'Another User',
        'username'              => 'taken_user',
        'email'                 => 'another@example.com',
        'password'              => 'password',
        'password_confirmation' => 'password',
        'office_id'             => $office->id,
    ]);

    $response->assertSessionHasErrors('username');
});

test('registration requires valid username format', function () {
    $office = Office::factory()->create();

    $response = $this->post('/register', [
        'name'                  => 'Test User',
        'username'              => 'Invalid Username!',
        'email'                 => 'test2@example.com',
        'password'              => 'password',
        'password_confirmation' => 'password',
        'office_id'             => $office->id,
    ]);

    $response->assertSessionHasErrors('username');
});
