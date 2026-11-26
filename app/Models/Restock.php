<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Restock extends Model
{
    //
    protected $fillable = [
        'inventory_id',
        'supplier_id',
        'quantity_added',
        'quantity_before',
        'quantity_after',
        'unit_cost',
        'note'
    ];

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(Inventory::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function restockedby(): BelongsTo
    {
        return $this->belongsTo(User::class, 'restocked_by');
    }
}
