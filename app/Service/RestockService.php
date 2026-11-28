<?php


namespace App\Service;
use App\Models\Inventory;
use App\Models\Purchase;
use Illuminate\Support\Facades\DB;


class RestockService
{
    public function __construct(private StockAlertService $alerts){}

    public function restock(Inventory $inventory, array $data, int $userId): Inventory
    {
        return DB::transaction(function () use ($inventory, $data, $userId) {
            // Lock the row so two simultaneous restocks can't overwrite each other
            $inventory = Inventory::lockForUpdate()->findOrFail($inventory->id);

            $previousStatus = $inventory->stock_status;

            $quantity = (int) $data['quantity'];
            $unitCost = (float) ($data['unit_cost'] ?? $inventory->item_cost);
            $subtotal = round($quantity * $unitCost, 2);

            // 1. Purchase record
            $purchase = Purchase::create([
                'supplier_id'   => $data['supplier_id'] ?? $inventory->supplier_id,
                'user_id'       => $userId,
                'product_id'    => $inventory->product_id,
                'total_amount'  => $subtotal,
                'status'        => Purchase::STATUS_RECEIVED,
                'purchase_date' => now(),
            ]);

            // 2. Purchase line item
            $purchase->items()->create([
                'product_id' => $inventory->product_id,
                'quantity'   => $quantity,
                'unit_cost'  => $unitCost,
                'subtotal'   => $subtotal,
            ]);

            // 3. Add the stock
            $inventory->increment('quantity', $quantity);
            $inventory->refresh();

            // 4. Alert only if the stock status changed to low/out
            $this->alerts->notifyIfNeeded($inventory, $previousStatus);

            return $inventory;
        });
    }
}
