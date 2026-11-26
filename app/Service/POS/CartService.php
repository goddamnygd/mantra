<?php


namespace App\Service\POS;

use App\Exceptions\PosException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Inventory;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class CartService
{
    public function getActiveCart(User $user): Cart
    {
        return Cart::firstOrCreate(
            ['user_id' => $user->id, 'tenant_id' => $user->tenant_id, 'status' => Cart::ACTIVE],
            ['total_amount' => 0, 'amount_paid' => 0, 'added_by' => $user->id],
        );
    }

    public function heldCarts(User $user): Collection
    {
        return Cart::where('user_id', $user->id)
            ->where('status', Cart::ON_HOLD)
            ->where('hold_until', '>=', now())
            ->latest()
            ->get();
    }

    public function addItem(Cart $cart, int $productId, int $quantity = 1): CartItem
    {
        $this->ensureActive($cart);

        return DB::transaction(function () use ($cart, $productId, $quantity) {
            $product = Inventory::where('product_id', $productId)->lockForUpdate()->first()
                ?? throw new PosException('Product not found.');

            $item = $cart->items()->where('product_id', $productId)->first();
            $newQty = ($item?->quantity ?? 0) + $quantity;

            if ($product->quantity < $newQty) {
                throw new PosException("Only {$product->quantity} of {$product->name} left in stock.");
            }

            $price = (string) ($product->selling_price ?? $product->item_cost);

            $item = $cart->items()->updateOrCreate(
                ['product_id' => $productId],
                [
                    'sku' => $product->sku,
                    'quantity' => $newQty,
                    'unit_price' => $price,
                    'sub_total' => bcmul($price, (string) $newQty, 2),
                ],
            );

            $cart->recalculateTotals();

            return $item;
        });
    }

    public function updateQuantity(CartItem $item, int $quantity): CartItem
    {
        $cart = $item->cart;
        $this->ensureActive($cart);

        return DB::transaction(function () use ($item, $cart, $quantity) {
            $stock = Inventory::where('product_id', $item->product_id)->lockForUpdate()->value('quantity') ?? 0;

            if ($stock < $quantity) {
                throw new PosException("Only {$stock} left in stock.");
            }

            $item->update([
                'quantity' => $quantity,
                'sub_total' => bcmul((string) $item->unit_price, (string) $quantity, 2),
            ]);

            $cart->recalculateTotals();

            return $item;
        });
    }

    public function removeItem(CartItem $item): void
    {
        $cart = $item->cart;
        $this->ensureActive($cart);

        $item->delete();
        $cart->recalculateTotals();
    }

    public function assignCustomer(Cart $cart, ?int $customerId): void
    {
        $this->ensureActive($cart);
        $cart->update(['customer_id' => $customerId]);
    }

    public function hold(Cart $cart, int $minutes = 60): void
    {
        $this->ensureActive($cart);

        if ($cart->items()->doesntExist()) {
            throw new PosException('Cannot hold an empty cart.');
        }

        $cart->update([
            'status' => Cart::ON_HOLD,
            'hold_until' => now()->addMinutes($minutes),
        ]);
    }

    public function resume(Cart $cart, User $user): Cart
    {
        if ($cart->status !== Cart::ON_HOLD) {
            throw new PosException('Only held carts can be resumed.');
        }

        return DB::transaction(function () use ($cart, $user) {
            // Only one active cart per cashier: park the current one if it has items.
            $current = $this->getActiveCart($user);
            if ($current->items()->exists()) {
                $this->hold($current);
            } else {
                $current->delete();
            }

            $cart->update(['status' => Cart::ACTIVE, 'hold_until' => null]);

            return $cart;
        });
    }

    public function cancel(Cart $cart): void
    {
        $this->ensureActive($cart);

        DB::transaction(function () use ($cart) {
            $cart->items()->delete();
            $cart->payments()->delete();
            $cart->update(['status' => Cart::CANCELLED, 'total_amount' => 0, 'amount_paid' => 0]);
        });
    }

    private function ensureActive(Cart $cart): void
    {
        if ($cart->status !== Cart::ACTIVE) {
            throw new PosException('This cart is no longer active.');
        }
    }
}
