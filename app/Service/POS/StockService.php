<?php


namespace App\Service\POS;

use App\Exceptions\PosException;
use App\Models\Inventory;

class StockService
{
    /** Call inside a DB transaction. */
    public function deduct(int $productId, int $quantity): void
    {
        $inventory = Inventory::where('product_id', $productId)->lockForUpdate()->first()
            ?? throw new PosException('Product no longer exists.');

        if ($inventory->quantity < $quantity) {
            throw new PosException("Insufficient stock for {$inventory->name}.");
        }

        $inventory->decrement('quantity', $quantity);

        // If you log movements, do it here. Adjust columns to your StockMovement table:
        // StockMovement::create([
        //     'product_id' => $productId,
        //     'type' => 'sale',
        //     'quantity' => -$quantity,
        // ]);
    }
}
