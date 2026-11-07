<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\Purchase;
use App\Models\Sale;
use App\Models\Transaction;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Carbon\CarbonPeriod;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class dashboardController extends Controller
{
    private const PAYMENT_COLORS = ['#6366f1', '#14b8a6', '#f59e0b', '#ec4899'];
    private const MAX_RANGE_DAYS = 365;

    public function index(Request $request): Response
    {
        [$from, $to, $preset] = $this->resolveRange($request);

        $days = (int) $from->copy()->startOfDay()->diffInDays($to->copy()->startOfDay()) + 1;


        $prevTo   = $from->copy()->subSecond();
        $prevFrom = $from->copy()->subDays($days)->startOfDay();

        $current  = $this->dailyRevenue($from, $to);
        $previous = $this->dailyRevenue($prevFrom, $prevTo);

        $revenue     = collect($current)->sum('revenue');
        $prevRevenue = collect($previous)->sum('revenue');

        $transactions = $this->salesInRange($from, $to)
            ->distinct()
            ->count('sales.transaction_id');

        return Inertia::render('dashboard', [
            'filters' => [
                'from'    => $from->toDateString(),
                'to'      => $to->toDateString(),
                'days'    => $days,
                'preset'  => $preset, //the custom date and preset for 7 days and 30 days
                'maxDate' => now()->toDateString(),
            ],

            'summary' => [
                'current'      => $current,
                'previous'     => $previous,
                'revenue'      => $revenue,
                'growth'       => $prevRevenue > 0
                    ? (($revenue - $prevRevenue) / $prevRevenue) * 100
                    : 0,
                'transactions' => $transactions,
                'averageSale'  => $transactions > 0 ? $revenue / $transactions : 0,
                'profit'       => $revenue - $this->costOfGoodsSold($from, $to),
                'payments'     => $this->payments($from, $to),
                'categories'   => $this->categories($from, $to),
                'products'     => $this->bestSellers($from, $to),
            ],

            'recentReceipts' => $this->recentReceipts($to),
            'stockAlerts'    => $this->stockAlerts(),
            'inventory'      => $this->inventorySummary(),
            'purchaseOrders' => $this->purchaseSummary($from, $to),
        ]);
    }

    /**
     * Custom from/to wins; otherwise the 7/30 day preset (default 7).
     *
     * @return array{0: CarbonInterface, 1: CarbonInterface, 2: string}
     */
    private function resolveRange(Request $request): array
    {
        $data = $request->validate([
            'from' => ['nullable', 'date', 'required_with:to'],
            'to'   => ['nullable', 'date', 'required_with:from', 'after_or_equal:from', 'before_or_equal:today'],
            'days' => ['nullable', 'in:7,30'],
        ]);

        if (! empty($data['from']) && ! empty($data['to'])) {
            $from = Carbon::parse($data['from'])->startOfDay();
            $to   = Carbon::parse($data['to'])->endOfDay();

            // keep the chart readable and the queries cheap
            if ($from->diffInDays($to) > self::MAX_RANGE_DAYS) {
                $from = $to->copy()->subDays(self::MAX_RANGE_DAYS - 1)->startOfDay();
            }

            return [$from, $to, 'custom'];
        }

        $days = (int) ($data['days'] ?? 7);

        return [
            now()->subDays($days - 1)->startOfDay(),
            now()->endOfDay(),
            (string) $days,
        ];
    }

    /** Sales whose transaction happened in the range. Prefix columns with sales. after this. */
    private function salesInRange(CarbonInterface $from, CarbonInterface $to): Builder
    {
        return Sale::query()
            ->join('transactions', 'transactions.id', '=', 'sales.transaction_id')
            ->whereBetween('transactions.transaction_date', [$from, $to]);
    }

    /** One row per day, zero-filled so current and previous always line up. */
    private function dailyRevenue(CarbonInterface $from, CarbonInterface $to): array
    {
        $rows = $this->salesInRange($from, $to)
            ->selectRaw('DATE(transactions.transaction_date) as d, SUM(sales.sub_total) as revenue')
            ->groupBy('d')
            ->pluck('revenue', 'd');

        return collect(CarbonPeriod::create($from->copy()->startOfDay(), $to->copy()->startOfDay()))
            ->map(fn ($day) => [
                'date'    => $day->toDateString(),
                'label'   => $day->format('M j'),
                'revenue' => (float) ($rows[$day->toDateString()] ?? 0),
            ])
            ->values()
            ->all();
    }

    /** Quantity sold × average item_cost of that product in inventories. */
    private function costOfGoodsSold(CarbonInterface $from, CarbonInterface $to): float
    {
        $costs = Inventory::query()
            ->select('product_id', DB::raw('AVG(item_cost) as unit_cost'))
            ->groupBy('product_id');

        return (float) $this->salesInRange($from, $to)
            ->leftJoinSub($costs, 'c', 'c.product_id', '=', 'sales.product_id')
            ->sum(DB::raw('sales.quantity * COALESCE(c.unit_cost, 0)'));
    }

    private function payments(CarbonInterface $from, CarbonInterface $to): array
    {
        return Transaction::query()
            ->join('payment_methods', 'payment_methods.id', '=', 'transactions.payment_method_id')
            ->whereBetween('transactions.transaction_date', [$from, $to])
            ->select('payment_methods.name', DB::raw('COUNT(*) as count'))
            ->groupBy('payment_methods.id', 'payment_methods.name')
            ->orderByDesc('count')
            ->get()
            ->values()
            ->map(fn ($r, $i) => [
                'name'  => $r->name,
                'count' => (int) $r->count,
                'color' => self::PAYMENT_COLORS[$i % count(self::PAYMENT_COLORS)],
            ])
            ->all();
    }

    private function categories(CarbonInterface $from, CarbonInterface $to): array
    {
        return $this->salesInRange($from, $to)
            ->join('products', 'products.id', '=', 'sales.product_id')
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->select('categories.name', DB::raw('SUM(sales.sub_total) as revenue'))
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('revenue')
            ->limit(3)
            ->get()
            ->map(fn ($r) => ['name' => $r->name, 'revenue' => (float) $r->revenue])
            ->all();
    }

    private function bestSellers(CarbonInterface $from, CarbonInterface $to): array
    {
        return $this->salesInRange($from, $to)
            ->join('products', 'products.id', '=', 'sales.product_id')
            ->select(
                'products.sku',
                'products.name',
                DB::raw('SUM(sales.quantity) as quantity'),
                DB::raw('SUM(sales.sub_total) as revenue'),
            )
            ->groupBy('products.id', 'products.sku', 'products.name')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get()
            ->map(fn ($r) => [
                'sku'      => $r->sku,
                'name'     => $r->name,
                'quantity' => (int) $r->quantity,
                'revenue'  => (float) $r->revenue,
            ])
            ->all();
    }

    /** Latest receipts on or before the end of the selected range. */
    private function recentReceipts(CarbonInterface $to): array
    {
        return Transaction::query()
            ->with('paymentMethod:id,name')
            ->withSum('sales as items', 'quantity')
            ->where('transaction_date', '<=', $to)
            ->latest('transaction_date')
            ->limit(4)
            ->get()
            ->map(fn ($t) => [
                'id'      => '#' . str_pad((string) $t->id, 5, '0', STR_PAD_LEFT),
                'time'    => $t->transaction_date->format('M j, g:i A'),
                'payment' => $t->paymentMethod?->name ?? '—',
                'items'   => (int) $t->items,
                'amount'  => (float) $t->total_amount,
            ])
            ->all();
    }

    /** Current stock snapshot (not date-filtered). */
    private function stockAlerts(): array
    {
        return Inventory::query()
            ->whereColumn('quantity', '<=', 'reorder_level')
            ->orderBy('quantity')
            ->limit(4)
            ->get(['sku', 'name', 'quantity', 'reorder_level'])
            ->map(fn ($i) => [
                'sku'     => $i->sku,
                'name'    => $i->name,
                'stock'   => $i->quantity,
                'reorder' => $i->reorder_level,
            ])
            ->all();
    }

    /** Current stock snapshot (not date-filtered). */
    private function inventorySummary(): array
    {
        $row = Inventory::query()
            ->selectRaw('
                COALESCE(SUM(item_cost * quantity), 0) as total_value,
                COALESCE(SUM(quantity), 0) as total_units,
                COALESCE(SUM(CASE WHEN quantity <= 0 THEN 1 ELSE 0 END), 0) as out_of_stock,
                COALESCE(SUM(CASE WHEN quantity > 0 AND quantity <= reorder_level THEN 1 ELSE 0 END), 0) as low_stock
            ')
            ->first();

        return [
            'totalValue' => (float) $row->total_value,
            'totalUnits' => (int) $row->total_units,
            'outOfStock' => (int) $row->out_of_stock,
            'lowStock'   => (int) $row->low_stock,
        ];
    }

    private function purchaseSummary(CarbonInterface $from, CarbonInterface $to): array
    {
        $row = Purchase::query()
            ->whereBetween('purchase_date', [$from, $to])
            ->selectRaw('COUNT(*) as count, COALESCE(SUM(total_amount), 0) as amount')
            ->first();

        return ['count' => (int) $row->count, 'amount' => (float) $row->amount];
    }
}
