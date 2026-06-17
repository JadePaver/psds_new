<?php

namespace App\Http\Controllers\Test;

use App\Http\Controllers\Controller;
use App\Models\Office;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TestController extends Controller
{
    public function index(Request $request): Response
    {
        $data = [
            'message' => 'Hello from Laravel!',
            'timestamp' => now()->toDateTimeString(),
            'items' => [
                ['id' => 1, 'name' => 'Item 1'],
                ['id' => 2, 'name' => 'Item 2'],
                ['id' => 3, 'name' => 'Item 33'],
            ],
            'user_count' => 100,
        ];

        return Inertia::render('test/test_page', $data);
    }

    public function getDepartments(): JsonResponse
    {
        $departments = Office::all(['id', 'name', 'code']);

        return response()->json([
            'success' => true,
            'data' => $departments,
        ]);
    }

    public function findDepartments(Request $request): JsonResponse
    {
        $query = $request->input('query');
        logger($request);


        $departments = Office::query()
            ->when($query, function ($q) use ($query) {
                $q->where('name', 'like', "%{$query}%")
                    ->orWhere('code', 'like', "%{$query}%");
            })
            ->select('id', 'name', 'code')
            ->orderBy('name')
            ->get();

        logger($departments);


        return response()->json([
            'success' => true,
            'data' => $departments,
        ]);
    }
}
