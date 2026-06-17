<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Mark the user's password reset request so the admin can reset it.
     * No email is sent — the admin processes reset requests in the user panel.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'username' => ['required', 'string'],
        ]);

        $user = User::where('username', $request->username)->first();

        if ($user) {
            $user->update(['password_reset_requested_at' => now()]);
        }

        return back()->with(
            'status',
            'Your password reset request has been submitted. Please contact the administrator to complete the reset.'
        );
    }
}
