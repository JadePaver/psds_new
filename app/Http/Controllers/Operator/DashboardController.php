<?php

namespace App\Http\Controllers\Operator;

use App\Enums\DeliveryStatus;
use App\Enums\RequestStatus;
use App\Http\Controllers\Controller;
use App\Models\DeliverySchedule;
use App\Models\Item;
use App\Models\ItemRequest;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('operator/dashboard', [
            'stats' => [
                'total_items'            => Item::count(),
                'pending_requests'       => ItemRequest::where('status', RequestStatus::Pending)->count(),
                'approved_requests'      => ItemRequest::where('status', RequestStatus::Approved)->count(),
                'scheduled_deliveries'   => DeliverySchedule::where('status', DeliveryStatus::Scheduled)->count(),
            ],
            'recent_requests' => ItemRequest::with(['user.office', 'item.office'])
                ->latest()
                ->limit(5)
                ->get(),
            'upcoming_deliveries' => DeliverySchedule::with(['itemRequest.item', 'itemRequest.user.office'])
                ->where('status', DeliveryStatus::Scheduled)
                ->orderBy('scheduled_date')
                ->limit(5)
                ->get(),
        ]);
    }
}
