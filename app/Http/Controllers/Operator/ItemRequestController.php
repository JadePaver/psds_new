<?php

namespace App\Http\Controllers\Operator;

use App\Enums\DeliveryStatus;
use App\Enums\RequestStatus;
use App\Http\Controllers\Controller;
use App\Models\ItemRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ItemRequestController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('operator/requests/index', [
            'requests' => ItemRequest::with(['user.office', 'item.office', 'deliverySchedule'])
                ->latest()
                ->paginate(15),
            'status_filter' => request('status'),
        ]);
    }

    public function show(ItemRequest $itemRequest): Response
    {
        return Inertia::render('operator/requests/show', [
            'request' => $itemRequest->load(['user.office', 'item.office', 'reviewer', 'deliverySchedule.operator']),
        ]);
    }

    /**
     * Approve a request and, when a delivery date is supplied, schedule the
     * delivery in the same step so the operator does not need a second page.
     */
    public function approve(Request $request, ItemRequest $itemRequest): RedirectResponse
    {
        $validated = $request->validate([
            'operator_notes' => 'nullable|string|max:1000',
            'scheduled_date' => 'nullable|date|after_or_equal:today',
        ]);

        $scheduleDelivery = ! empty($validated['scheduled_date'])
            && ! $itemRequest->deliverySchedule()->exists();

        DB::transaction(function () use ($request, $itemRequest, $validated, $scheduleDelivery) {
            $itemRequest->update([
                'status'         => RequestStatus::Approved,
                'operator_notes' => $validated['operator_notes'] ?? null,
                'reviewed_by'    => $request->user()->id,
                'reviewed_at'    => now(),
            ]);

            if ($scheduleDelivery) {
                $this->createSchedule($itemRequest, $request->user()->id, $validated['scheduled_date']);
            }
        });

        return back()->with('success', $scheduleDelivery
            ? 'Request approved and delivery scheduled.'
            : 'Request approved.');
    }

    public function reject(Request $request, ItemRequest $itemRequest): RedirectResponse
    {
        $validated = $request->validate([
            'operator_notes' => 'required|string|max:1000',
        ]);

        $itemRequest->update([
            'status'         => RequestStatus::Rejected,
            'operator_notes' => $validated['operator_notes'],
            'reviewed_by'    => $request->user()->id,
            'reviewed_at'    => now(),
        ]);

        return back()->with('success', 'Request rejected.');
    }

    /**
     * Schedule a delivery for an already-approved request straight from the
     * requests list, without opening the dedicated scheduling page.
     */
    public function scheduleDelivery(Request $request, ItemRequest $itemRequest): RedirectResponse
    {
        abort_if($itemRequest->status !== RequestStatus::Approved, 403, 'Request must be approved before scheduling delivery.');
        abort_if($itemRequest->deliverySchedule()->exists(), 409, 'A delivery is already scheduled for this request.');

        $validated = $request->validate([
            'scheduled_date' => 'required|date|after_or_equal:today',
            'notes'          => 'nullable|string|max:1000',
        ]);

        $this->createSchedule($itemRequest, $request->user()->id, $validated['scheduled_date'], $validated['notes'] ?? null);

        return back()->with('success', 'Delivery scheduled.');
    }

    private function createSchedule(ItemRequest $itemRequest, int $operatorId, string $scheduledDate, ?string $notes = null): void
    {
        $itemRequest->deliverySchedule()->create([
            'operator_id'    => $operatorId,
            'scheduled_date' => $scheduledDate,
            'status'         => DeliveryStatus::Scheduled,
            'notes'          => $notes,
        ]);
    }
}
