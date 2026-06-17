<?php

use App\Models\User;

test('reset password link screen can be rendered', function () {
    $response = $this->get('/forgot-password');

    $response->assertStatus(200);
});

test('password reset request marks the user account', function () {
    $user = User::factory()->create();

    $this->post('/forgot-password', ['username' => $user->username])
        ->assertSessionHas('status');

    expect($user->fresh()->password_reset_requested_at)->not->toBeNull();
});

test('password reset request for unknown username still returns success status', function () {
    $this->post('/forgot-password', ['username' => 'nobody'])
        ->assertSessionHas('status');
});
