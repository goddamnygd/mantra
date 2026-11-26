<?php


namespace App\Observers;

use App\Models\Inventory;
use App\Service\AuditLogger;

class InventoryObservers
{
    public function __construct(private AuditLogger $logger)
    {
    }

    public function created(Inventory $inventory): void
    {
        $this->logger->record('Added New Item', $inventory->id);
    }

    public function updated(Inventory $inventory): void
    {
        $action = $inventory->wasChanged('quantity') ? 'Changed Item Quantity' : 'Updated Item';

        $this->logger->record($action, $inventory->id);
    }

    public function deleted(Inventory $inventory): void
    {
        $this->logger->record('Removed Item', $inventory->id);
    }
}
