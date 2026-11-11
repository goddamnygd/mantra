<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    //
    protected $fillable = [
      'tenant_id',
      'name',
      'contact_number'
    ];

    public function carts(): HasMany
    {
        return $this->hasMany(Cart::class);
    }
}
