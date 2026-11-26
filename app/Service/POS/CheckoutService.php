<?php


namespace App\Service\POS;

use App\Exceptions\PosException;
use App\Models\Cart;
use App\Models\PaymentMethod;
use App\Models\Sale;
use App\Models\Transaction;
use App\Models\User;
use App\Service\Payment\PaymentHandlerResolver;
use Illuminate\Support\Facades\DB;

class CheckoutService
{
    public function __construct(
        private PaymentHandlerResolver $handlers,
        private StockService $stock,
    ) {
    }

/**
 * @param array<int, array{payment_method_id:int, amount:numeric-string|float, reference_no?:string}> $payments
 */
    public function checkout(Cart $cart, array $payments, User $user): Transaction
    {
        return DB::transaction(function () use ($cart, $payments, $user) {
            // Lock the cart so two checkouts can't run on it at once.
            $cart = Cart::whereKey($cart->id)->lockForUpdate()->firstOrFail();

            if ($cart->status !== Cart::ACTIVE) {
                throw new PosException('Cart is no longer active.');
            }

            $items = $cart->items()->get();

            if ($items->isEmpty()) {
                throw new PosException('Cart is empty.');
            }

            $cart->recalculateTotals();
            $total = (string) $cart->total_amount;

            /* ---------------------------------------------------------- */
            /* 1. Process payments (handler is picked by the resolver)     */
            /* ---------------------------------------------------------- */
            $paid = '0.00';
            $primaryMethodId = null;

            foreach ($payments as $payment) {
                $method = PaymentMethod::where('is_active', true)->find($payment['payment_method_id'])
                    ?? throw new PosException('Invalid payment method.');

                $amount = $this->handlers->resolve($method)->process(
                    $method,
                    number_format((float) $payment['amount'], 2, '.', ''),
                    ['reference_no' => $payment['reference_no'] ?? null],
                );

                $cart->payments()->create([
                    'payment_method' => $method->id, // column name in cart_payments
                    'amount' => $amount,
                    'paid_at' => now(),
                ]);

                $paid = bcadd($paid, $amount, 2);
                $primaryMethodId ??= $method->id;
            }

            if (bccomp($paid, $total, 2) < 0) {
                throw new PosException('Payment is less than the total amount.');
            }

            $change = bcsub($paid, $total, 2);

            /* ---------------------------------------------------------- */
            /* 2. Create the transaction                                   */
            /* ---------------------------------------------------------- */
            $transaction = Transaction::create([
                'user_id' => $user->id,
                'quantity' => $items->sum('quantity'),
                'unit_price' => 0, // header-level; per-line prices live in sales
                'sub_total' => $total,
                'total_amount' => $total,
                'payment_method_id' => $primaryMethodId,
                'amount_tendered' => $paid,
                'change_amount' => $change,
                'transaction_date' => now(),
                'sync_status' => 'pending',
            ]);

            /* ---------------------------------------------------------- */
            /* 3. Sales lines + stock deduction                            */
            /* ---------------------------------------------------------- */
            foreach ($items as $item) {
                Sale::create([
                    'transaction_id' => $transaction->id,
                    'user_id' => $user->id, // required by your sales table
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'sub_total' => $item->sub_total,
                ]);

                $this->stock->deduct($item->product_id, $item->quantity);
            }

            /* ---------------------------------------------------------- */
            /* 4. Close the cart                                           */
            /* ---------------------------------------------------------- */
            $cart->update([
                'status' => Cart::COMPLETED,
                'transaction_id' => $transaction->id,
                'amount_paid' => $paid,
                'updated_by' => $user->id,
            ]);

            return $transaction;
        });
    }
}
