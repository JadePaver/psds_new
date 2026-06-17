<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Item;
use Inertia\Inertia;
use Inertia\Response;

class ItemBrowseController extends Controller
{
    public function index(): Response
    {
        $user  = request()->user();
        $items = Item::where('office_id', $user->office_id)
            ->with('office')
            ->latest()
            ->paginate(15);

        $myRequestedTotals = $user->itemRequests()
            ->whereIn('item_id', $items->pluck('id'))
            ->whereIn('status', ['pending', 'approved'])
            ->selectRaw('item_id, SUM(quantity_requested) as total')
            ->groupBy('item_id')
            ->pluck('total', 'item_id');

        $items->getCollection()->transform(function (Item $item) use ($myRequestedTotals) {
            $item->available_qty = max(0, $item->quantity - (int) $myRequestedTotals->get($item->id, 0));

            return $item;
        });

        return Inertia::render('user/items/index', [
            'items' => $items,
        ]);
    }

    public function show(Item $item): Response
    {
        $user = request()->user();

        $this->authorize('view', $item);

        $myTotalRequested = $user->itemRequests()
            ->where('item_id', $item->id)
            ->whereIn('status', ['pending', 'approved'])
            ->sum('quantity_requested');

        return Inertia::render('user/items/show', [
            'item'               => $item->load('office'),
            'my_request'         => $user->itemRequests()
                ->where('item_id', $item->id)
                ->with('deliverySchedule')
                ->latest()
                ->first(),
            'my_total_requested' => (int) $myTotalRequested,
            'available_qty'      => max(0, $item->quantity - (int) $myTotalRequested),
        ]);
    }
}
