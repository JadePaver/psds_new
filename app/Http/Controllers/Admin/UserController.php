<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Office;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(): Response
    {
        $users = User::with('office')
            ->orderBy('name')
            ->paginate(20);

        return Inertia::render('admin/users/index', [
            'users'             => $users,
            'pendingResetCount' => User::whereNotNull('password_reset_requested_at')->count(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/create', [
            'offices' => Office::orderBy('name')->get(),
            'roles'   => collect(UserRole::cases())->map(fn ($r) => ['value' => $r->value, 'label' => $r->label()]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name'      => ['required', 'string', 'max:255'],
            'username'  => ['required', 'string', 'min:3', 'max:50', 'unique:users,username', 'regex:/^[a-z0-9_]+$/'],
            'email'     => ['required', 'email', 'unique:users,email'],
            'password'  => ['required', 'string', 'min:8', 'confirmed'],
            'role'      => ['required', Rule::enum(UserRole::class)],
            'office_id' => ['nullable', 'exists:offices,id'],
        ]);

        User::create([
            'name'      => $request->string('name')->toString(),
            'username'  => $request->string('username')->toString(),
            'email'     => $request->string('email')->toString(),
            'password'  => Hash::make($request->string('password')->toString()),
            'role'      => UserRole::from($request->string('role')->toString()),
            'office_id' => $request->input('office_id'),
            'is_active' => true,
        ]);

        return redirect()->route('admin.users.index')
            ->with('success', 'User created successfully.');
    }

    public function edit(User $user): Response
    {
        return Inertia::render('admin/users/edit', [
            'user'    => $user->load('office'),
            'offices' => Office::orderBy('name')->get(),
            'roles'   => collect(UserRole::cases())->map(fn ($r) => ['value' => $r->value, 'label' => $r->label()]),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $request->validate([
            'name'      => ['required', 'string', 'max:255'],
            'username'  => ['required', 'string', 'min:3', 'max:50', Rule::unique('users', 'username')->ignore($user->id), Rule::regex('/^[a-z0-9_]+$/')],
            'email'     => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password'  => ['nullable', 'string', 'min:8', 'confirmed'],
            'role'      => ['required', Rule::enum(UserRole::class)],
            'office_id' => ['nullable', 'exists:offices,id'],
        ]);

        $user->name      = $request->string('name')->toString();
        $user->username  = $request->string('username')->toString();
        $user->email     = $request->string('email')->toString();
        $user->role      = UserRole::from($request->string('role')->toString());
        $user->office_id = $request->input('office_id');

        if ($request->filled('password')) {
            $user->password = Hash::make($request->string('password')->toString());
        }

        $user->save();

        return redirect()->route('admin.users.index')
            ->with('success', 'User updated successfully.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        $user->delete();

        return redirect()->route('admin.users.index')
            ->with('success', 'User deleted.');
    }

    public function toggleActive(Request $request, User $user): RedirectResponse
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'You cannot deactivate your own account.');
        }

        $user->update(['is_active' => ! $user->is_active]);

        $message = $user->is_active ? "Account for {$user->name} has been activated." : "Account for {$user->name} has been deactivated.";

        return back()->with('success', $message);
    }

    public function resetPassword(User $user): RedirectResponse
    {
        $user->update([
            'password'                    => Hash::make('password123'),
            'password_reset_requested_at' => null,
        ]);

        return back()->with('success', "Password for {$user->name} has been reset to 'password123'. Ask them to change it after logging in.");
    }
}
