<?php

namespace App\Providers;

use App\Models\DeliverySchedule;
use App\Models\Item;
use App\Models\ItemRequest;
use App\Policies\DeliverySchedulePolicy;
use App\Policies\ItemPolicy;
use App\Policies\ItemRequestPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(Item::class, ItemPolicy::class);
        Gate::policy(ItemRequest::class, ItemRequestPolicy::class);
        Gate::policy(DeliverySchedule::class, DeliverySchedulePolicy::class);
    }
}
