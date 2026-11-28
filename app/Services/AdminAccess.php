<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\DB;

final class AdminAccess
{
    public static function whileAuthorized(int $actorId, Closure $action): mixed
    {
        abort_unless($actorId > 0, 403, __('server.admin_only'));

        return DB::transaction(static function () use ($actorId, $action): mixed {
            $current = DB::table('users')->where('id', $actorId)
                ->lockForUpdate()->first(['role', 'is_banned']);
            abort_unless($current && $current->role === 'admin' && !(bool) $current->is_banned,
                403, __('server.admin_only'));

            return $action();
        });
    }
}
