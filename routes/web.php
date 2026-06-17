<?php

use App\Http\Controllers\User\DashboardController as UserDashboardController;
use App\Http\Controllers\User\ItemBrowseController;
use App\Http\Controllers\User\MyRequestController;
use App\Http\Controllers\Test\TestController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [UserDashboardController::class, 'index'])->name('dashboard');

    Route::prefix('my')->name('user.')->group(function () {
        Route::get('items', [ItemBrowseController::class, 'index'])->name('items.index');
        Route::get('items/{item}', [ItemBrowseController::class, 'show'])->name('items.show');

        Route::get('requests', [MyRequestController::class, 'index'])->name('requests.index');
        Route::post('requests', [MyRequestController::class, 'store'])->name('requests.store');
        Route::get('requests/{itemRequest}', [MyRequestController::class, 'show'])->name('requests.show');
        Route::post('requests/{itemRequest}/cancel', [MyRequestController::class, 'cancel'])->name('requests.cancel');
    });
});

Route::get('test', [TestController::class, 'index'])->name('test.show');
Route::get('test/departments', [TestController::class, 'getDepartments'])->name('test.departments');
Route::get('test/departments/search', [TestController::class, 'findDepartments'])->name('test.departments.search');

require __DIR__.'/operator.php';
require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
