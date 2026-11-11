<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Query\Builder;

class Cart extends Model
{
    public const ACTIVE = 'active';
    public const ON_HOLD = 'on_hold';
    public const COMPLETED = 'completed';
    public const CANCELLED = 'cancelled';

    //this are the data values
    protected $fillable = [
        'tenant_id',
        'customer_id',
        'user_id',
        'status',
        'total_amount',
        'amount_paid',
        'hold_until',
        'transaction_id',
        'added_by',
        'updated_by'
    ];

    protected $status = [
        'total_amount' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'hold_until' => 'datetime'
    ];

    //Relationship for the data

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class, 'transaction_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(CartPayment::class);
    }

    public function scopeOnholdA(Builder $query): Builder
    {
        return $query->where('status', self::ON_HOLD);
    }

    public function scopeExpiredHolds(Builder $query): Builder
    {
        return $query->onHold()->where('hold_until', '<', now());
    }

    public function getBalanceAttribute(): string
    {
        return bcsub((string) $this->total_amount, (string) $this->amount_paid, 2);
    }

    public function recalculateTotals(): void
    {
        $this->total_amount =  $this->items()->sum('sub_total');
        $this->amount_paid = $this->payments()->sum('amount');
        $this->save();
    }


}
