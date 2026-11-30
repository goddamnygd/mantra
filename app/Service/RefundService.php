<?php


namespace App\Service;

use App\Models\Inventory;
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

            // Put the refunded items back into inventory
            foreach ($locked->sales as $sale) {
                Inventory::where('product_id', $sale->product_id)
                    ->orderByDesc('id')
                    ->limit(1)
                    ->increment('quantity', $sale->quantity);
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
