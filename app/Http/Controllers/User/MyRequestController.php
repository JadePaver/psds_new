<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreItemRequestRequest;
use App\Models\Item;
use App\Models\ItemRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MyRequestController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('user/requests/index', [
            'requests' => request()->user()
                ->itemRequests()
                ->with(['item.office', 'deliverySchedule'])
                ->latest()
                ->paginate(15),
        ]);
    }

    public function store(StoreItemRequestRequest $request): RedirectResponse
    {
        $item = Item::findOrFail($request->item_id);

        abort_if($item->office_id !== $request->user()->office_id, 403, 'You can only request items assigned to your office.');

        ItemRequest::create([
            'user_id'            => $request->user()->id,
            'item_id'            => $request->item_id,
            'quantity_requested' => $request->quantity_requested,
            'reason'             => $request->reason,
            'status'             => 'pending',
        ]);

        return to_route('user.items.index')
            ->with('success', 'Your request has been submitted.');
    }

    public function show(ItemRequest $itemRequest): Response
    {
        $this->authorize('view', $itemRequest);

        return Inertia::render('user/requests/show', [
            'request' => $itemRequest->load(['item.office', 'reviewer', 'deliverySchedule.operator']),
        ]);
    }

    public function cancel(\Illuminate\Http\Request $request, ItemRequest $itemRequest): RedirectResponse
    {
        $this->authorize('cancel', $itemRequest);

        $itemRequest->update([
            'status' => 'cancelled',
            'cancellation_remarks' => $request->remarks,
        ]);

        return to_route('user.requests.show', $itemRequest)
            ->with('success', 'Your request has been cancelled.');
    }
}
