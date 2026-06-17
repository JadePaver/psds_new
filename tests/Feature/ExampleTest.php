<?php

it('root redirects guests to login', function () {
    $response = $this->get('/');

    $response->assertRedirect('/login');
});
