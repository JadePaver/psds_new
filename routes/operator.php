<?php

use App\Http\Controllers\Operator\DashboardController;
use App\Http\Controllers\Operator\DeliveryScheduleController;
use App\Http\Controllers\Operator\ItemController;
use App\Http\Controllers\Operator\ItemRequestController;
use App\Http\Controllers\Operator\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'operator'])->prefix('operator')->name('operator.')->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::resource('items', ItemController::class);
    Route::patch('items/{item}/add-delivery-quantity', [ItemController::class, 'addDeliveryQuantity'])->name('items.add-delivery-quantity');
    Route::patch('items/{item}/dispense', [ItemController::class, 'dispense'])->name('items.dispense');

    Route::get('requests', [ItemRequestController::class, 'index'])->name('requests.index');
    Route::get('requests/{itemRequest}', [ItemRequestController::class, 'show'])->name('requests.show');
    Route::patch('requests/{itemRequest}/approve', [ItemRequestController::class, 'approve'])->name('requests.approve');
    Route::patch('requests/{itemRequest}/reject', [ItemRequestController::class, 'reject'])->name('requests.reject');
    Route::patch('requests/{itemRequest}/schedule-delivery', [ItemRequestController::class, 'scheduleDelivery'])->name('requests.schedule-delivery');

    Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('reports/items', [ReportController::class, 'items'])->name('reports.items');

    Route::get('schedules', [DeliveryScheduleController::class, 'index'])->name('schedules.index');
    Route::get('requests/{itemRequest}/schedule', [DeliveryScheduleController::class, 'create'])->name('schedules.create');
    Route::post('requests/{itemRequest}/schedule', [DeliveryScheduleController::class, 'store'])->name('schedules.store');
    Route::patch('schedules/{deliverySchedule}/deliver', [DeliveryScheduleController::class, 'markDelivered'])->name('schedules.deliver');
    Route::patch('schedules/{deliverySchedule}/cancel', [DeliveryScheduleController::class, 'cancel'])->name('schedules.cancel');
});
