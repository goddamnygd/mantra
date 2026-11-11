<?php


namespace App\Service;
use App\Models\AlertSetting;
use App\Models\Inventory;
use App\Notifications\alertStock;

class StockAlertService
{
    public function notify(Inventory $inventory, string $status): void
    {
        $column = $status === Inventory::STATUS_OUT ? 'out_of_stock_enabled' : 'low_stock_enabled';

        AlertSetting::query()
            ->with()
            ->get()
            ->each();

    }
}
