<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlertSetting extends Model
{
    //
    protected $fillable = [
        'user_id',
        'low_stock_enabled',
        'out_of_stock_enabled',
        'default_reorder_level'
    ];

    protected function casts():array
    {
        return [
            'low_stock_enabled' => 'boolean',
            'out_of_stock_enabled' => 'boolean',
            'default_reorder_level' => 'integer'
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
