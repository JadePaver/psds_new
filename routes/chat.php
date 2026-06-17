<?php

use App\Http\Controllers\ChatController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->prefix('chat')->name('chat.')->group(function () {
    Route::get('/',                              [ChatController::class, 'index'])->name('index');
    Route::post('/open',                         [ChatController::class, 'openConversation'])->name('open');
    Route::post('/messages',                     [ChatController::class, 'store'])->name('store');
    Route::get('/{conversation}',                [ChatController::class, 'show'])->name('show');
    Route::post('/{conversation}/read',          [ChatController::class, 'markRead'])->name('read');
});
