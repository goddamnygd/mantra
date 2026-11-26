<?php


namespace App\Service;
use App\Models\User;
use App\Models\Inventory;
use App\Notifications\StockLevelNotification;
use Illuminate\Notifications\Notification;

class StockAlertService
{
    public function notify(Inventory $inventory, string $prevStatus): void
    {
        $current = $inventory->stock_status;

        if ($current === $prevStatus || $current === Inventory::STATUS_IN){
            return;
        }
        Notification::send(User::all(), new StockLevelNotification($inventory, $current));
    }

    public function notifyIfNeeded($inventory, $previousStatus)
    {
    }
}
