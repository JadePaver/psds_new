<?php

namespace App\Http\Controllers\Operator;

use App\Http\Controllers\Controller;
use App\Http\Requests\Operator\AddDeliveryQuantityRequest;
use App\Http\Requests\Operator\DispenseItemRequest;
use App\Http\Requests\Operator\StoreItemRequest;
use App\Http\Requests\Operator\UpdateItemRequest;
use App\Models\Item;
use App\Models\ItemDelivery;
use App\Models\Office;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ItemController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('operator/items/index', [
            'items'      => Item::with('office')
                ->latest()
                ->paginate(15),
            'deliveries' => ItemDelivery::with('item.office', 'recorder')
                ->latest()
                ->paginate(15, ['*'], 'deliveries_page'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('operator/items/create', [
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(StoreItemRequest $request): RedirectResponse
    {
        $item = Item::create(array_merge(
            $request->validated(),
            ['created_by' => $request->user()->id]
        ));

        return to_route('operator.items.show', $item)
            ->with('success', 'Item created successfully.');
    }

    public function show(Item $item): Response
    {
        return Inertia::render('operator/items/show', [
            'item'       => $item->load('office', 'creator'),
            'requests'   => $item->requests()
                ->with('user.office', 'deliverySchedule')
                ->latest()
                ->paginate(10),
            'deliveries' => $item->deliveries()
                ->with('recorder')
                ->latest()
                ->paginate(10, ['*'], 'deliveries_page'),
        ]);
    }

    public function edit(Item $item): Response
    {
        return Inertia::render('operator/items/edit', [
            'item'    => $item->load('office'),
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function update(UpdateItemRequest $request, Item $item): RedirectResponse
    {
        $item->update($request->validated());

        return to_route('operator.items.show', $item)
            ->with('success', 'Item updated successfully.');
    }

    public function addDeliveryQuantity(AddDeliveryQuantityRequest $request, Item $item): RedirectResponse
    {
        $validated = $request->validated();

        $item->increment('quantity_delivered', $validated['quantity_to_add']);

        ItemDelivery::create([
            'item_id'       => $item->id,
            'recorded_by'   => $request->user()->id,
            'quantity'      => $validated['quantity_to_add'],
            'supplier_name' => $validated['supplier_name'],
            'delivery_date' => $validated['delivery_date'],
        ]);

        return to_route('operator.items.index')
            ->with('success', 'Delivery supplies quantity added successfully.');
    }

    public function dispense(DispenseItemRequest $request, Item $item): RedirectResponse
    {
        $validated = $request->validated();

        $item->increment('quantity_distributed', $validated['quantity']);

        return to_route('operator.items.index')
            ->with('success', 'Item dispensed successfully.');
    }

    public function destroy(Item $item): RedirectResponse
    {
        $item->delete();

        return to_route('operator.items.index')
            ->with('success', 'Item deleted successfully.');
    }
}
