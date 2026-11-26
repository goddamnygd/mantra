<?php


namespace App\Service;

use App\Models\Inventory;

class InventorySummaryService
{
    public function summary(): array
    {
        return [
            'total_value'    => (float) Inventory::query()
                ->selectRaw('COALESCE(SUM(quantity * item_cost), 0) as total')
                ->value('total'),
            'total_supplies' => (int) Inventory::query()->sum('quantity'),
            'low_stock'      => Inventory::query()->stockStatus(Inventory::STATUS_LOW)->count()
                + Inventory::query()->stockStatus(Inventory::STATUS_OUT)->count(),
        ];
    }
}
