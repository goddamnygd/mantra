<?php


namespace App\Notifiers;


use App\Contracts\StockAlertRecipientsInterface;
use App\Contracts\StockNotifierInterface;
use App\Models\Inventory;
use App\Notifications\StockLevelNotification;
use Illuminate\Support\Facades\Notification;

class DatabaseStockNotifier
{
    public function __construct(
        private StockAlertRecipientsInterface $recipients,
    ) {}

    public function notifyIfNeeded(Inventory $inventory, string $previousStatus): void
    {
        $current = $inventory->stock_status;

        if ($current === $previousStatus || $current === Inventory::STATUS_IN) {
        return;
        }

        Notification::send(
            $this->recipients->get(),
            new StockLevelNotification($inventory, $current)
        );
    }
}
