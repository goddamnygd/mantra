<?php

namespace App\Http\Controllers;

use App\Exceptions\PosException;
use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\CheckoutRequest;
use App\Http\Requests\SelectCustomerRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Inventory;
use App\Models\PaymentMethod;
use App\Service\POS\CartService;
use App\Service\POS\CheckoutService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class POSController extends Controller
{
    public function __construct(
        private CartService $carts,
        private CheckoutService $checkout,
    ) {
    }

public function index(Request $request): Response
{
    $user = $request->user();
    $cart = $this->carts->getActiveCart($user)->load(['items.product', 'customer']);

    return Inertia::render('pos/index', [
        'cart' => $this->cartPayload($cart),
        'bestSelling' => $this->bestSelling($user->tenant_id),
        'heldCarts' => $this->carts->heldCarts($user)->map(fn (Cart $c) => [
            'id' => $c->id,
            'total_amount' => $c->total_amount,
            'hold_until' => $c->hold_until?->toIso8601String(),
        ]),
        'customers' => Customer::where('tenant_id', $user->tenant_id)
            ->orderBy('name')->get(['id', 'name', 'contact_number']),
        'paymentMethods' => PaymentMethod::where('is_active', true)->get(['id', 'name']),
    ]);
}

public function addItem(AddCartItemRequest $request): RedirectResponse
{
    return $this->attempt(function () use ($request) {
        $cart = $this->carts->getActiveCart($request->user());
        $this->carts->addItem($cart, $request->integer('product_id'), $request->integer('quantity', 1));
    });
}

public function updateItem(UpdateCartItemRequest $request, CartItem $item): RedirectResponse
{
    $this->authorizeItem($request, $item);

    return $this->attempt(fn () => $this->carts->updateQuantity($item, $request->integer('quantity')));
}

public function removeItem(Request $request, CartItem $item): RedirectResponse
{
    $this->authorizeItem($request, $item);

    return $this->attempt(fn () => $this->carts->removeItem($item));
}

public function selectCustomer(SelectCustomerRequest $request): RedirectResponse
{
    return $this->attempt(function () use ($request) {
        $cart = $this->carts->getActiveCart($request->user());
        $this->carts->assignCustomer($cart, $request->input('customer_id'));
    });
}

public function hold(Request $request): RedirectResponse
{
    return $this->attempt(function () use ($request) {
        $cart = $this->carts->getActiveCart($request->user());
        $this->carts->hold($cart, $request->integer('minutes', 60));
    }, 'Cart put on hold.');
}

public function resume(Request $request, Cart $cart): RedirectResponse
{
    abort_unless($cart->user_id === $request->user()->id, 403);

    return $this->attempt(fn () => $this->carts->resume($cart, $request->user()), 'Cart resumed.');
}

public function cancel(Request $request): RedirectResponse
{
    return $this->attempt(function () use ($request) {
        $this->carts->cancel($this->carts->getActiveCart($request->user()));
    }, 'Cart cleared.');
}

public function checkout(CheckoutRequest $request): RedirectResponse
{
    try {
        $cart = $this->carts->getActiveCart($request->user());
        $transaction = $this->checkout->checkout($cart, $request->validated('payments'), $request->user());
    } catch (PosException $e) {
        return back()->withErrors(['checkout' => $e->getMessage()]);
    }

    return to_route('pos.index')->with('success', "Sale #{$transaction->id} completed.");
}

// ---- helpers (presentation only) ----

private function attempt(callable $action, ?string $success = null): RedirectResponse
{
    try {
        $action();
    } catch (PosException $e) {
        return back()->withErrors(['pos' => $e->getMessage()]);
    }

    return back()->with($success ? ['success' => $success] : []);
}

private function authorizeItem(Request $request, CartItem $item): void
{
    abort_unless($item->cart->user_id === $request->user()->id, 403);
}

private function cartPayload(Cart $cart): array
{
    return [
        'id' => $cart->id,
        'customer' => $cart->customer?->only(['id', 'name']),
        'items' => $cart->items->map(fn (CartItem $i) => [
            'id' => $i->id,
            'product_id' => $i->product_id,
            'name' => $i->product?->name,
            'quantity' => $i->quantity,
            'unit_price' => $i->unit_price,
            'sub_total' => $i->sub_total,
        ])->values(),
        'subtotal' => $cart->total_amount,
        'taxes' => '0.00',
        'total' => $cart->total_amount,
    ];
}

private function bestSelling(int $tenantId)
{
    // Adjust to your Sale columns if they differ.
    return Inventory::query()
        ->select('inventories.*')
        ->withSum('sales as sold_qty', 'quantity')
        ->where('quantity', '>', 0)
        ->orderByDesc('sold_qty')
        ->limit(6)
        ->get()
        ->map(fn (Inventory $p) => [
            'product_id' => $p->product_id,
            'name' => $p->name,
            'price' => $p->selling_price ?? $p->item_cost,
            'image_path' => $p->image_path,
            'stock' => $p->quantity,
        ]);
}
}
