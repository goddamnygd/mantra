<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Refund extends Model
{
    //
    protected $fillable = [
        'transaction_id',
        'user_id',
        'amount',
        'reason',
        'refunded_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2', 'refunded_at' => 'datetime'
        ];
    }
}
