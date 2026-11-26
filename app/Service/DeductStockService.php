<?php


namespace App\Service;
use App\Models\Inventory;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DeductStockService
{
    public function __construct(private StockAlertService $alerts) {}

    public function deduct(int $inventoryId, int $quantity): Inventory
    {
        return DB::transaction(function () use ($inventoryId, $quantity) {
            $inventory = Inventory::lockForUpdate()->findOrFail($inventoryId);

            if ($inventory->quantity < $quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Only {$inventory->quantity} left for {$inventory->name}.",
                ]);
            }

            $previousStatus = $inventory->stock_status;

            $inventory->decrement('quantity', $quantity);
            $inventory->refresh();

            $this->alerts->notifyIfNeeded($inventory, $previousStatus);

            return $inventory;
        });
    }
}
