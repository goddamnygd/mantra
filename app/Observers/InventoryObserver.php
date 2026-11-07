<?php

namespace App\Observers;

use App\Models\Inventory;


class InventoryObserver
{
    /**
     * Handle the Inventory "created" event.
     */
    public function created(Inventory $inventory): void
    {
        //
        $this->check($inventory, null);
    }

    /**
     * Handle the Inventory "updated" event.
     */
    public function updated(Inventory $inventory): void
    {
        //
        if (!$inventory->wasChanged(['quantity', 'reorder_level'])){
            return;
        }

        $before = Inventory::statusFor(
            (int) $inventory->getOriginal('quantity'),
            (int) $inventory->getOriginal('reorder_level'),
        );

        $after = $inventory->stock_status;

        if ($before !== $after && $after !== Inventory::STATUS_IN){
            $this->alerts->notify($inventory, $after);
        }
    }

    /**
     * Handle the Inventory "deleted" event.
     */
    public function deleted(Inventory $inventory): void
    {
        //
    }

    /**
     * Handle the Inventory "restored" event.
     */
    public function restored(Inventory $inventory): void
    {
        //
    }

    /**
     * Handle the Inventory "force deleted" event.
     */
    public function forceDeleted(Inventory $inventory): void
    {
        //
    }
}
