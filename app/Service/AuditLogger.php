<?php


namespace App\Service;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

class AuditLogger
{
    public function record(string $action, int $recordId, ?int $userId = null): ?AuditLog
    {
        $userId ??= Auth::id();

        // Nobody is logged in (seeders, console commands, queued jobs): nothing to attribute.
        if ($userId === null) {
            return null;
        }

        return AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'record_id' => $recordId,
        ]);
    }
}
