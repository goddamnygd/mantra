<?php


namespace App\Service;
use App\Models\Inventory;
use App\Models\Restock;
use Illuminate\Support\Facades\DB;


class RestockService
{
    public function __construct(private StockAlertService $alerts){}

    public function restock(Inventory $inventory, array $data, int $userId): Inventory
    {
        return DB::transaction(function () use ($inventory, $data, $userId) {
            $inventory = Inventory::lockForUpdate()->findOrFail($inventory->id);

            $before         = $inventory->quantity;
            $previousStatus = $inventory->stock_status;

            $inventory->increment('quantity', $data['quantity']);
            $inventory->refresh();

            Restock::create([
                'inventory_id'    => $inventory->id,
                'supplier_id'     => $data['supplier_id'] ?? $inventory->supplier_id,
                'restocked_by'    => $userId,
                'quantity_added'  => $data['quantity'],
                'quantity_before' => $before,
                'quantity_after'  => $inventory->quantity,
                'unit_cost'       => $data['unit_cost'] ?? $inventory->item_cost,
                'note'            => $data['note'] ?? null,
            ]);

            $this->alerts->notifyIfNeeded($inventory, $previousStatus);

            return $inventory;
        });
    }
}
