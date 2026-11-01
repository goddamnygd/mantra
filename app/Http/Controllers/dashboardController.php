<?php

namespace App\Http\Controllers;


use App\Models\Inventory;
use App\Models\Purchase;
use App\Models\Sale;
use App\Models\Transaction;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;



class dashboardController extends Controller
{
    //
    public function index(Request $request): Response
    {

        $days = (int) $request->query('days') === 30 ? 30 : 7;

        $to = \Symfony\Component\Clock\now()->endOfDay();
        $from = \Symfony\Component\Clock\now()->subDays($days - 1)->startOfDay();
        $prevTo = $from->copy->subSecond;
        $prevFrom = $from->copy->subdays($days);

        $current = $this->dailyRevenue($from, $to);
        $previous = $this->dailyRevenue($prevFrom, $prevTo);

        $revenue = collect($current)->sum('revenue');
        $prevRevenue = collect($previous)->sum('revenue');

        $transactions = Sale::whereBetween('created_at',
            [$from, $to])
            ->distinct()->count('transactions_id');


        return Inertia::render('Dashboard', [
            'filters' => ['days' => $days],
            'summary' => [
                'current' => $current,
                'previous' => $previous,
                'revenue' => $revenue,
                'growth' => $prevRevenue > 0 ? (($revenue - $prevRevenue) / $prevRevenue) * 100 : 0,
                'transaction' => $transactions,
                'averageSale' => $revenue - $this->costofGoodSold($from, $to),
                'payments' => $this->payments($from, $to),
                'categories'=> $this->categories($from, $to),
                'products' => $this->bestSellers($from, $to)
            ],

            //'recentRecipts' => $this->recentRecipts(),
            'stockAlert' => $this->stockAlert(),
            'inventory' => $this->inventorySummary(),
            'purchaseOrders' => $this->purchaseSummary()
        ]);
    }

    private function dailyRevenue(Carbon $from, Carbon $to): array
    {
        $rows = Sale::whereBetween('created_at', [$from, $to])
            ->selectRaw('DATE(created_at) as d, SUM(sub_total) as revenue')
            ->groupby('d')
            ->pluck('revenue', 'd');

        return collect(CarbonPeriod::create($from
            ->copy()->startOfDay(), $to->copy()->startOfDay()))
            ->map(fn ($day)=> [
                'date' => $day->toDateString(),
                'label' => $day->format('M,j'),
                'revenue' => (float) ($rows[$day->toDateString()] ?? 0),
            ])
            ->values()
            ->all();
    }

    private function costofGoodSold(Carbon $from, Carbon $to){
        $cost = Inventory::query()
            ->select('product_id', DB::raw('AVG(item_cost) as unit_cost'))
            ->groupBy('product_id');

        return (float) Sale::query()
            ->leftJoinSub($cost, 'c', 'c.product', '=' ,'sales.product_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->sum(DB::raw('sales.quantity * COALESCE(c.unit_cost, 0)'));
    }

    private function stockAlert(): array
    {
        return Inventory::query()
            ->whereColumn('quantity', '<=', 'reorder_level')
            ->orderBy('quantity')
            ->limit(4)
            ->get(['sku', 'name', 'quantity', 'reorder_level'])
            ->map(fn ($i) => [
                'sku' => $i->sku,
                'name' => $i->name,
                'quantity' => $i->quantity,
                'reorder' => $i->reorder_level
            ])->all();
    }

    private function payments(Carbon $from, Carbon $to): array
    {
        return Transaction::query()
            ->whereBetween('created_at', [$from, $to])
            ->select('payment_method', DB::raw('COUNT(*) as count'))
            ->groupBy('payment_method')
            ->orderByDesc('count')
            ->get()
            ->values()
            ->map(fn ($r, $i) => [
                'name' => ucfirst($r->payment_method),
                'count' => (int) $r->count,
            ])->all();
    }

    private function categories(Carbon $from, Carbon $to): array
    {
        return Sale::query()
            ->join('products', 'product.id' ,'=', 'sales.product')
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->select('categories.name', DB::raw('SUM(sales.sub_total) as revenue'))
            ->groupBy('categories.name')
            ->orderByDesc('revenue')
            ->limit(3)
            ->get()
            ->map(fn($r) => [
                'name' => $r->name,
                'revenue' => (float) $r->revenue
            ])
            ->all();
    }

    private function bestSellers(Carbon $from, Carbon $to): array
    {
        return Sale::query()
            ->join('products','product.id', '=', 'sales.product_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->select('product.sku','product.name',
                DB::raw('SUM(sales.quantity) as quantity'),
                DB::raw('SUM(sales.sub_total) as revenue')
            )
            ->groupBy('product.id', 'product.sku','product.name')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get()
            ->map(fn($r) => [
                'sku' => $r->sku,
                'name' => $r->name,
                'quantity' => $r->quantity,
                'revenue' => (float) $r->revenue
            ])->all();
    }


    private function inventorySummary(): array
    {
        $row = Inventory::query()
            ->selectRaw(
                'COALASCE(SUM(item_cost * quantity), 0) as total_value,
                         COALASCE(SUM(quantity), 0) as total_units,
                         SUM(CASE WHEN quantity <= 0 THEN 1 ELSE 0 END) as out_of_stock,
                         SUM(CASE WHEN quantity > 0 AND quantity <= reorder_level THEN 1 ELSE 0 END) as low_stock
                ')
            ->first();
        return [
            'totalValue' => (float) $row->total_value,
            'totalUnits' => (int) $row->total_units,
            'out_of_stock' => (int) $row->out_of_stock,
            'low_of_stock' => (int) $row->low_of_stock
        ];
    }

    private function purchaseSummary(Carbon $from, Carbon $to): array
    {

    }

}
