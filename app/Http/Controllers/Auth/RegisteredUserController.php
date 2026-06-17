<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Office;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('auth/register', [
            'offices' => Office::orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'      => 'required|string|max:255',
            'username'  => ['required', 'string', 'min:3', 'max:50', 'unique:users,username', 'regex:/^[a-z0-9_]+$/'],
            'email'     => 'required|string|lowercase|email|max:255|unique:users,email',
            'password'  => ['required', 'confirmed', Rules\Password::defaults()],
            'office_id' => 'required|exists:offices,id',
        ]);

        User::create([
            'name'      => $request->name,
            'username'  => $request->username,
            'email'     => $request->email,
            'password'  => Hash::make($request->password),
            'role'      => UserRole::EndUser,
            'office_id' => $request->office_id,
            'is_active' => false,
        ]);

        return to_route('login')
            ->with('status', 'Your account has been created and is pending activation. Please contact the administrator.');
    }
}
