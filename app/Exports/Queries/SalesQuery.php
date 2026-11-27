<?php


namespace App\Exports\Queries;

use App\Models\Refund;
use App\Models\Transaction;
use App\Exports\ReportFilter;

class SalesQuery
{
    public function rows(ReportFilter $filter): array
    {
        $transactions = $filter
            ->applyTo(Transaction::query()->with('customer:id,name'))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        $refunds = Refund::query()
            ->whereIn('transaction_id', $transactions->pluck('id'))
            ->selectRaw('transaction_id, SUM(amount) as total')
            ->groupBy('transaction_id')
            ->pluck('total', 'transaction_id');

        return $transactions->map(function (Transaction $t) use ($refunds) {
            $refunded = (float) $refunds->get($t->id, 0);

            return [
                'reference' => $t->reference_no ?? 'TXN-'.$t->id,
                'customer' => $t->customer?->name ?? 'Walk-in Customer',
                'payment' => (string) $t->payment_method,
                'amount' => (float) $t->total_amount,
                'refunded' => $refunded,
                'status' => $refunded > 0 ? 'Refunded' : 'Completed',
                'datetime' => $t->created_at->format('Y-m-d H:i'),
            ];
        })->all();
    }

    public function kpis(array $rows): array
    {
        $gross = array_sum(array_column($rows, 'amount'));
        $refunds = array_sum(array_column($rows, 'refunded'));
        $refundedOrders = count(array_filter($rows, fn ($r) => $r['status'] === 'Refunded'));

        return [
            'net_total' => round($gross - $refunds, 2),
            'transaction_count' => count($rows) - $refundedOrders,
            'total_refunds' => round($refunds, 2),
            'refunded_orders' => $refundedOrders,
        ];
    }
}
