<?php


namespace App\Service;

use App\Models\Refund;
use App\Models\Transaction;

class SalesService
{
    public function range(?string $period): array
    {
        $days = config('sales.periods')[$period] ?? 1;

        return [now()->subDays($days - 1)->startOfDay(), now()->endOfDay()];
    }

    public function summary(array $range): array
    {
        $transactions = Transaction::whereBetween('transaction_date', $range);
        $refunds = Refund::whereBetween('refunded_at', $range);

        return [
            'sales_total'       => (float) (clone $transactions)->where('status', 'completed')->sum('total_amount'),
            'transaction_count' => (clone $transactions)->count(),
            'completed_count'   => (clone $transactions)->where('status', 'completed')->count(),
            'refund_total'      => (float) (clone $refunds)->sum('amount'),
            'refund_count'      => (clone $refunds)->count(),
        ];
    }

    public function transactions(array $range, ?string $search)
    {
        return Transaction::with(['customer:id,name', 'paymentMethod:id,name'])
            ->whereBetween('transaction_date', $range)
            ->when($search, function ($query, $term) {
                $query->where(function ($q) use ($term) {
                    $q->whereHas('customer', fn ($c) => $c->where('name', 'like', "%{$term}%"));

                    $digits = (int) preg_replace('/\D/', '', $term);
                    if ($digits > 10000) {
                        $q->orWhere('id', $digits - 10000); // TXN-10482 -> id 482
                    }
                });
            })
            ->latest('transaction_date')
            ->paginate(10)
            ->withQueryString()
            ->through(fn ($t) => [
                'id'             => $t->id,
                'reference'      => $t->reference,
                'customer'       => $t->customer?->name ?? 'Walk-in',
                'payment_method' => $t->paymentMethod?->name,
                'amount'         => (float) $t->total_amount,
                'status'         => $t->status,
                'date'           => $t->transaction_date?->format('Y-n-d / H:i'),
            ]);
    }

    public function receipt(Transaction $transaction): array
    {
        $transaction->load(['customer:id,name', 'paymentMethod:id,name', 'sales.product']);

        return [
            'reference'      => $transaction->reference,
            'customer'       => $transaction->customer?->name ?? 'Walk-in',
            'date'           => $transaction->transaction_date?->format('Y-n-d / H:i'),
            'payment_method' => $transaction->paymentMethod?->name,
            'status'         => $transaction->status,
            'total'          => (float) $transaction->total_amount,
            'items'          => $transaction->sales->map(fn ($s) => [
                'name'      => $s->product?->name,
                'quantity'  => $s->quantity,
                'sub_total' => (float) $s->sub_total,
            ]),
        ];
    }
}
