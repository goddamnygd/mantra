<?php


namespace App\Service;

use App\Models\Product;
use App\Models\Refund;
use App\Models\Transaction;
use DomainException;
use Illuminate\Support\Facades\DB;

class RefundService
{
    public function refund(Transaction $transaction, int $userId, string $reason): Refund
    {
        return DB::transaction(function () use ($transaction, $userId, $reason) {
            $locked = Transaction::with('sales')->lockForUpdate()->findOrFail($transaction->id);

            if ($locked->status === 'refunded') {
                throw new DomainException('This transaction has already been refunded.');
            }

            foreach ($locked->sales as $sale) {
                // change 'stock' to your products column name
                Product::whereKey($sale->product_id)->increment('stock', $sale->quantity);
            }

            $refund = $locked->refund()->create([
                'user_id'     => $userId,
                'amount'      => $locked->total_amount,
                'reason'      => $reason,
                'refunded_at' => now(),
            ]);

            $locked->update(['status' => 'refunded']);

            return $refund;
        });
    }
}
