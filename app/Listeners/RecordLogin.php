<?php


namespace App\Listeners;

use App\Service\AuditLogger;
use Illuminate\Auth\Events\Login;

class RecordLogin
{
    public function __construct(private  AuditLogger $logger)
    {
    }

    public function handle(Login $event): void
    {
        $userId = (int) $event->user->getAuthIdentifier();

    // For a login, the "record" affected is the user's own account.
        $this->logger->record('Logged In', $userId, $userId);
    }
}
