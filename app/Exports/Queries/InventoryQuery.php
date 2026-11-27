<?php


namespace App\Exports\Queries;

use App\Models\Inventory;

class InventoryQuery
{
    private const STATUS_LABELS = [
        Inventory::STATUS_IN => 'In Stock',
        Inventory::STATUS_LOW => 'Low Stock',
        Inventory::STATUS_OUT => 'Out of Stock',
    ];

    public function rows(): array
    {
        return Inventory::query()
            ->with('category:id,name')
            ->orderBy('sku')
            ->get()
            ->map(fn (Inventory $i) => [
                'sku' => (string) $i->sku,
                'name' => (string) $i->name,
                'category' => $i->category?->name ?? 'Uncategorized',
                'quantity' => (int) $i->quantity,
                'unit_price' => (float) $i->item_cost,
                'status' => self::STATUS_LABELS[$i->stock_status],
                'date_added' => $i->date_added?->format('Y-m-d') ?? '',
            ])
            ->all();
    }

    public function kpis(array $rows): array
    {
        return [
            'total_value' => round(array_sum(array_map(fn ($r) => $r['quantity'] * $r['unit_price'], $rows)), 2),
            'total_units' => array_sum(array_column($rows, 'quantity')),
            'low_stock' => count(array_filter($rows, fn ($r) => $r['status'] === 'Low Stock')),
            'out_of_stock' => count(array_filter($rows, fn ($r) => $r['status'] === 'Out of Stock')),
        ];
    }
}
