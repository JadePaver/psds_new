<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Item;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response|RedirectResponse
    {
        $user = request()->user()->load('office');

        if ($user->isOperator()) {
            return to_route('operator.dashboard');
        }

        return Inertia::render('user/dashboard');
    }
}
