<?php

namespace App\Http\Controllers\Operator;

use App\Enums\DeliveryStatus;
use App\Http\Controllers\Controller;
use App\Models\DeliverySchedule;
use App\Models\Item;
use App\Models\Office;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(Request $request): Response
    {
        $date = $request->filled('date')
            ? Carbon::parse($request->date)->toDateString()
            : Carbon::today()->toDateString();

        $officeId = $request->filled('office_id') ? (int) $request->office_id : null;

        $query = DeliverySchedule::with(['itemRequest.item.office', 'itemRequest.user.office'])
            ->whereIn('status', [DeliveryStatus::Scheduled, DeliveryStatus::Delivered])
            ->whereDate('scheduled_date', $date)
            ->orderBy('status');

        if ($officeId) {
            $query->whereHas('itemRequest.item', fn ($q) => $q->where('office_id', $officeId));
        }

        return Inertia::render('operator/reports/index', [
            'schedules' => $query->get(),
            'date' => $date,
            'office_id' => $officeId,
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function items(Request $request): Response
    {
        $year = $request->filled('year') ? (int) $request->year : now()->year;
        $officeId = $request->filled('office_id') ? (int) $request->office_id : null;

        $query = Item::with('office')
            ->where('year', $year)
            ->orderBy('name');

        if ($officeId) {
            $query->where('office_id', $officeId);
        }

        $years = Item::distinct()->orderByDesc('year')->pluck('year');

        return Inertia::render('operator/reports/items', [
            'items' => $query->get(),
            'year' => $year,
            'office_id' => $officeId,
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
            'years' => $years,
        ]);
    }
}
