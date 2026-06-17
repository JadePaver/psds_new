<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureIsOperator
{
    public function handle(Request $request, Closure $next): Response
    {
        $role = $request->user()?->role;

        if (! $role || ! in_array($role, [UserRole::Operator, UserRole::Admin])) {
            abort(403, 'Access denied. Operator role required.');
        }

        return $next($request);
    }
}
