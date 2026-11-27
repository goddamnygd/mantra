<?php


namespace App\Exports\Queries;

use App\Models\Refund;
use App\Models\Sale;
use App\Exports\ReportFilter;

class TrendingItemsQuery
{
    public function top(ReportFilter $filter, int $limit = 10): array
    {
        $query = Sale::query()
            ->join('transactions', 'transactions.id', '=', 'sales.transaction_id')
            ->join('products', 'products.id', '=', 'sales.product_id')
            ->whereNotIn(
                'transactions.id',
                Refund::query()->whereNotNull('transaction_id')->select('transaction_id')
            );

        return $filter->applyTo($query)
            ->selectRaw('products.name as name, products.sku as sku, SUM(sales.quantity) as units, SUM(sales.sub_total) as total')
            ->groupBy('sales.product_id', 'products.name', 'products.sku')
            ->orderByDesc('total')
            ->limit($limit)
            ->get()
            ->map(fn ($r, $i) => [
                'rank' => $i + 1,
                'label' => "{$r->name} ({$r->sku})",
                'units' => (int) $r->units,
                'total' => (float) $r->total,
            ])
            ->all();
    }
}
