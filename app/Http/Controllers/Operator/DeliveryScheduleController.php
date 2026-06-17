<?php

namespace App\Http\Controllers\Operator;

use App\Enums\DeliveryStatus;
use App\Enums\RequestStatus;
use App\Http\Controllers\Controller;
use App\Models\DeliverySchedule;
use App\Models\ItemRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DeliveryScheduleController extends Controller
{
    public function index(): Response
    {
        $schedules = DeliverySchedule::with(['itemRequest.item.office', 'itemRequest.user'])
            ->orderBy('scheduled_date')
            ->get();

        return Inertia::render('operator/schedules/index', [
            'schedules' => $schedules,
        ]);
    }

    public function create(ItemRequest $itemRequest): Response
    {
        abort_if($itemRequest->status !== RequestStatus::Approved, 403, 'Request must be approved before scheduling delivery.');

        return Inertia::render('operator/schedules/create', [
            'request' => $itemRequest->load(['user.office', 'item']),
        ]);
    }

    public function store(Request $request, ItemRequest $itemRequest): RedirectResponse
    {
        abort_if($itemRequest->status !== RequestStatus::Approved, 403, 'Request must be approved before scheduling delivery.');

        $request->validate([
            'scheduled_date' => 'required|date|after_or_equal:today',
            'notes'          => 'nullable|string|max:1000',
        ]);

        DeliverySchedule::create([
            'item_request_id' => $itemRequest->id,
            'operator_id'     => $request->user()->id,
            'scheduled_date'  => $request->scheduled_date,
            'status'          => DeliveryStatus::Scheduled,
            'notes'           => $request->notes,
        ]);

        return to_route('operator.requests.show', $itemRequest)
            ->with('success', 'Delivery scheduled successfully.');
    }

    public function markDelivered(Request $request, DeliverySchedule $deliverySchedule): RedirectResponse
    {
        $this->authorize('markDelivered', $deliverySchedule);

        $deliverySchedule->update([
            'status'       => DeliveryStatus::Delivered,
            'delivered_at' => now(),
        ]);

        return back()->with('success', 'Delivery marked as delivered.');
    }

    public function cancel(Request $request, DeliverySchedule $deliverySchedule): RedirectResponse
    {
        $this->authorize('cancel', $deliverySchedule);

        $deliverySchedule->update([
            'status' => DeliveryStatus::Cancelled,
        ]);

        return back()->with('success', 'Delivery cancelled.');
    }
}
