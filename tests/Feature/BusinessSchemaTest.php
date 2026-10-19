<?php

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\PaymentMethod;
use App\Models\Product;
use App\Models\Products;
use App\Models\Purchase;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\QueryException;

it('persists the business graph with working relationships and casts', function () {
    $user = User::factory()->create();
    $role = Role::create(['name' => 'Cashier', 'employee' => true, 'added_by' => $user->id]);
    $user->role()->associate($role)->save();
    $category = Category::create(['name' => 'Groceries']);
    $product = $category->products()->create([
        'name' => 'Coffee', 'price' => '12.50', 'date_added' => '2026-10-16 09:00:00',
    ]);
    $supplier = Supplier::create([
        'name' => 'Coffee Supplier', 'contact_number' => '+63001234567', 'created_by' => $user->id,
    ]);
    $inventory = $product->inventories()->create([
        'supplier_id' => $supplier->id, 'category_id' => $category->id,
        'quantity' => 10, 'item_cost' => '8.25', 'reorder_level' => 2, 'added_by' => $user->id,
    ]);
    $purchase = Purchase::create([
        'supplier_id' => $supplier->id, 'user_id' => $user->id,
        'product_id' => $product->id, 'total_amount' => '82.50', 'purchase_date' => now(),
    ]);
    $item = $purchase->items()->create([
        'product_id' => $product->id, 'quantity' => 10, 'unit_cost' => '8.25', 'subtotal' => '82.50',
    ]);
    $method = PaymentMethod::create(['name' => 'Cash']);
    $transaction = Transaction::create([
        'user_id' => $user->id, 'payment_method_id' => $method->id,
        'quantity' => 2, 'total_amount' => '25.00', 'amount_tendered' => '30.00',
        'change_amount' => '5.00', 'transaction_date' => now(),
    ]);
    $sale = $transaction->sales()->create([
        'product_id' => $product->id, 'user_id' => $user->id,
        'quantity' => 2, 'unit_price' => '12.50', 'sub_total' => '25.00', 'discount' => 0,
    ]);
    $audit = $user->auditLogs()->create(['action' => 'sale.created', 'record_id' => $sale->id]);

    expect($product->category->is($category))->toBeTrue()
        ->and($inventory->product->is($product))->toBeTrue()
        ->and($inventory->supplier->is($supplier))->toBeTrue()
        ->and($inventory->category->is($category))->toBeTrue()
        ->and($inventory->addedBy->is($user))->toBeTrue()
        ->and($supplier->createdBy->is($user))->toBeTrue()
        ->and($supplier->inventories->first()->is($inventory))->toBeTrue()
        ->and($purchase->supplier->is($supplier))->toBeTrue()
        ->and($purchase->product->is($product))->toBeTrue()
        ->and($purchase->user->is($user))->toBeTrue()
        ->and($item->purchase->is($purchase))->toBeTrue()
        ->and($item->product->is($product))->toBeTrue()
        ->and($transaction->paymentMethod->is($method))->toBeTrue()
        ->and($transaction->user->is($user))->toBeTrue()
        ->and($method->transactions->first()->is($transaction))->toBeTrue()
        ->and($sale->transaction->is($transaction))->toBeTrue()
        ->and($sale->product->is($product))->toBeTrue()
        ->and($sale->user->is($user))->toBeTrue()
        ->and($audit->user->is($user))->toBeTrue()
        ->and($user->role->is($role))->toBeTrue()
        ->and($role->users->first()->is($user))->toBeTrue()
        ->and($role->addedBy->is($user))->toBeTrue()
        ->and($user->purchases->first()->is($purchase))->toBeTrue()
        ->and($user->transactions->first()->is($transaction))->toBeTrue()
        ->and($user->sales->first()->is($sale))->toBeTrue()
        ->and($user->inventories->first()->is($inventory))->toBeTrue()
        ->and($product->fresh()->price)->toBe('12.50')
        ->and($inventory->fresh()->item_cost)->toBe('8.25')
        ->and($transaction->fresh()->change_amount)->toBe('5.00')
        ->and($product->fresh()->date_added->format('Y-m-d'))->toBe('2026-10-16')
        ->and($category->fresh()->is_active)->toBeTrue()
        ->and($category->fresh()->is_deleted)->toBeFalse()
        ->and($role->fresh()->employee)->toBeTrue()
        ->and($supplier->fresh()->contact_number)->toBe('+63001234567');

    // The existing controller still uses the plural Products class.
    $legacyProduct = Products::findOrFail($product->id);
    expect($legacyProduct->inventories->first()->is($inventory))->toBeTrue()
        ->and($legacyProduct->category->is($category))->toBeTrue();
});

it('enforces one inventory record per supplier and product', function () {
    $category = Category::create(['name' => 'Groceries']);
    $product = $category->products()->create([]);
    $supplier = Supplier::create(['name' => 'Supplier']);
    $attributes = ['product_id' => $product->id, 'supplier_id' => $supplier->id];
    Inventory::create($attributes);

    expect(fn () => Inventory::create($attributes))->toThrow(QueryException::class);
});

it('rejects orphaned business references and deletion of referenced products', function () {
    $category = Category::create(['name' => 'Groceries']);
    $product = $category->products()->create([]);
    $supplier = Supplier::create(['name' => 'Supplier']);
    Inventory::create(['product_id' => $product->id, 'supplier_id' => $supplier->id]);

    expect(fn () => $product->delete())->toThrow(QueryException::class);
    expect(fn () => Product::create(['category_id' => 999999]))->toThrow(QueryException::class);
});

it('cascades purchase items without deleting products or suppliers', function () {
    $category = Category::create(['name' => 'Groceries']);
    $product = $category->products()->create([]);
    $supplier = Supplier::create(['name' => 'Supplier']);
    $purchase = Purchase::create(['supplier_id' => $supplier->id, 'product_id' => $product->id]);
    $item = $purchase->items()->create(['product_id' => $product->id]);
    $purchase->delete();

    $this->assertDatabaseMissing('purchase_items', ['id' => $item->id]);
    $this->assertDatabaseHas('products', ['id' => $product->id]);
    $this->assertDatabaseHas('suppliers', ['id' => $supplier->id]);
});

it('nulls optional author references but preserves business history', function () {
    $user = User::factory()->create();
    $supplier = Supplier::create(['created_by' => $user->id, 'updated_by' => $user->id]);
    $user->delete();
    expect($supplier->fresh()->created_by)->toBeNull()
        ->and($supplier->fresh()->updated_by)->toBeNull();

    $user = User::factory()->create();
    AuditLog::create(['user_id' => $user->id, 'action' => 'test']);
    expect(fn () => $user->delete())->toThrow(QueryException::class);
});

it('keeps role tenant and system flags out of public user mass assignment', function () {
    $user = new User;
    foreach (['role_id', 'tenant_id', 'is_active', 'is_deleted', 'added_by', 'updated_by'] as $field) {
        expect($user->isFillable($field))->toBeFalse();
    }
});
