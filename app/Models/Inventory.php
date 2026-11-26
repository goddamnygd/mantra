<?php

namespace App\Models;

use App\Observers\InventoryObservers;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;

#[ObservedBy(InventoryObservers::class)]
class Inventory extends Model
{

    public const STATUS_IN = 'in_stock';
    public const STATUS_LOW = 'low_stock';
    public const STATUS_OUT = 'out_of_stock';

    protected $fillable = [
        'product_id',
        'supplier_id',
        'sku',
        'name',
        'item_cost',
        'quantity',
        'added_by',
        'image_path',
        'description',
        'reorder_level',
        'category_id',
        'date_added',
    ];

    protected function casts(): array
    {
        return [
            'item_cost' => 'decimal:2',
            'quantity' => 'integer',
            'reorder_level' => 'integer',
            'date_added' => 'datetime',
        ];
    }

    protected $appends = ['stock_status'];

    protected static function statusFor(int $quantity, int $reorderLevel): string
    {
        return match (true){
            $quantity  <= 0 => self::STATUS_OUT,
            $quantity <= $reorderLevel => self::STATUS_LOW,
            default => self::STATUS_IN
        };
    }


    protected function stockStatus(): Attribute
    {
        return Attribute::get(fn() => self::statusFor((int) $this->quantity, (int) $this->reorder_level));
    }
    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return BelongsTo<Supplier, $this> */
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsTo<User, $this> */
    public function addedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'added_by');
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        return $query->when($term, fn ($q) => $q->where(fn ($q) => $q
            ->where('name', 'like', "%{$term}%")
            ->orWhere('sku', 'like', "%{$term}%")));
    }

    public function scopeInCategory(Builder $query, ?int $categoryId): Builder
    {
        return $query->when($categoryId, fn ($q) => $q->where('category_id', $categoryId));
    }

    public function scopeStockStatus(Builder $query, ?string $status): Builder
    {
        return match ($status) {
            self::STATUS_OUT => $query->where('quantity', '<=', 0),
            self::STATUS_LOW => $query->where('quantity', '>', 0)
                ->whereColumn('quantity', '<=', 'reorder_level'),
            self::STATUS_IN  => $query->whereColumn('quantity', '>', 'reorder_level'),
            default          => $query, // no filter
        };
    }

    public function sales(): HasMany
    {
        return $this->hasMany(Sale::class, 'product_id', 'product_id');
    }

}
