<?php

namespace App\Http\Middleware;

use App\Services\AdminAccess;
use Closure;
use Illuminate\Http\Request;

/**
 * Never authorize administration from a role cached in an authenticated session.
 *
 * A locked, CURRENT administrator row protects the whole downstream request,
 * including sensitive reads, group grants, settings, plugins, categories and
 * imports. On row-locking transactional engines (e.g. MySQL/InnoDB), a ban or
 * demotion of the same account cannot commit between authorization and the
 * guarded response's database work. Nested DB::transaction calls are safe.
 * SQLite does not offer SELECT FOR UPDATE or equivalent row-level guarantees.
 */
class RequireAdmin
{
    public function handle(Request $request, Closure $next): mixed
    {
        return AdminAccess::whileAuthorized((int) ($request->user()?->id ?? 0), fn () => $next($request));
    }
}
