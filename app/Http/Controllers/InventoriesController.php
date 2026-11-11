<?php

namespace App\Http\Controllers;

use App\Http\Requests\RestockInventoryRequest;
use App\Http\Requests\StoreInventoryRequest;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class InventoriesController extends Controller
{
    /**
     * Stock list with filters + summary counts (in stock / low / out).
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:in_stock,low_stock,out_of_stock'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
        ]);

        $inventories = Inventory::query()
            ->with(['product:id,name,sku', 'supplier:id,name', 'category:id,name'])
            ->when($filters['search'] ?? null, fn ($q, $search) => $q->where(
                fn ($q) => $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
            ))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->stockStatus($status))
            ->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->when($filters['supplier_id'] ?? null, fn ($q, $id) => $q->where('supplier_id', $id))
            ->latest('date_added')
            ->paginate(15)
            ->withQueryString();

        // One query for all the summary numbers (portable CASE instead of SUM(boolean)).
        $summary = Inventory::query()
            ->selectRaw('
                COUNT(*) AS total_items,
                COALESCE(SUM(quantity * item_cost), 0) AS total_value,
                COALESCE(SUM(CASE WHEN quantity <= 0 THEN 1 ELSE 0 END), 0) AS out_of_stock,
                COALESCE(SUM(CASE WHEN quantity > 0 AND quantity <= reorder_level THEN 1 ELSE 0 END), 0) AS low_stock
            ')
            ->first();

        return Inertia::render('inventory/index', [
            'inventories' => $inventories,
            'summary' => [
                'total_items' => (int) $summary->total_items,
                'total_value' => (float) $summary->total_value,
                'out_of_stock' => (int) $summary->out_of_stock,
                'low_stock' => (int) $summary->low_stock,
            ],
            'filters' => $filters,
            // Options for the "Add product to inventory" form
            'products' => Product::query()->orderBy('name')->get(['id', 'name', 'sku', 'price', 'category_id']),
            'suppliers' => Supplier::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'categories' => Category::query()->where('is_active', true)->where('is_deleted', false)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    /**
     * Add a product to the inventory. Pass an existing product_id,
     * or a new_product payload to create the product at the same time.
     */
    public function store(StoreInventoryRequest $request): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($request, $data) {
            $product = isset($data['product_id'])
                ? Product::findOrFail($data['product_id'])
                : Product::create([
                    'name' => $data['new_product']['name'],
                    'sku' => $data['new_product']['sku'],
                    'price' => $data['new_product']['price'],
                    'category_id' => $data['new_product']['category_id'],
                    'date_added' => now(),
                ]);

            $defaultReorder = $request->user()->stockAlertSetting?->default_reorder_level ?? 10;

            Inventory::create([
                'product_id' => $product->id,
                'supplier_id' => $data['supplier_id'] ?? null,
                'sku' => $product->sku,
                'name' => $product->name,
                'category_id' => $product->category_id,
                'item_cost' => $data['item_cost'],
                'quantity' => $data['quantity'],
                'reorder_level' => $data['reorder_level'] ?? $defaultReorder,
                'description' => $data['description'] ?? null,
                'image_path' => $request->file('image')?->store('inventory', 'public'),
                'added_by' => $request->user()->id,
                'date_added' => now(),
            ]);
        });

        return back()->with('success', 'Product added to inventory.');
    }

    /**
     * Edit an item's details: name, SKU, category, image, supplier, cost, reorder level.
     * Name / SKU / category are also synced to the linked Product so the two never drift.
     * Quantity is changed only through restock (or sales / adjustments), never here.
     */
    public function update(UpdateInventoryRequest $request, Inventory $inventory): RedirectResponse
    {
        $data = $request->validated();
        $oldImage = $inventory->image_path;
        $newImage = $request->file('image')?->store('inventory', 'public');

        DB::transaction(function () use ($request, $inventory, $data, $newImage) {
            $inventory->fill([
                'name' => $data['name'],
                'sku' => $data['sku'],
                'category_id' => $data['category_id'],
                'supplier_id' => $data['supplier_id'] ?? null,
                'item_cost' => $data['item_cost'],
                'reorder_level' => $data['reorder_level'],
                'description' => $data['description'] ?? null,
            ]);

            if ($newImage) {
                $inventory->image_path = $newImage;
            } elseif ($request->boolean('remove_image')) {
                $inventory->image_path = null;
            }

            $inventory->save(); // observer re-checks stock status if reorder_level changed

            $inventory->product?->update([
                'name' => $data['name'],
                'sku' => $data['sku'],
                'category_id' => $data['category_id'],
            ]);
        });

        // Delete the old file only after the DB change succeeded.
        if ($oldImage && $oldImage !== $inventory->image_path) {
            Storage::disk('public')->delete($oldImage);
        }

        return back()->with('success', 'Item updated.');
    }

    /**
     * Add stock to an existing inventory item.
     * Row is locked so two simultaneous restocks/sales can't overwrite each other.
     * Alerts are handled by InventoryObserver whenever quantity changes.
     */
    public function restock(RestockInventoryRequest $request, Inventory $inventory): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($inventory, $data) {
            $locked = Inventory::query()->lockForUpdate()->findOrFail($inventory->id);

            $extra = isset($data['item_cost']) ? ['item_cost' => $data['item_cost']] : [];
            $locked->increment('quantity', $data['quantity'], $extra);

            // If you have a StockMovement model, log the restock here:
            // StockMovement::create([...]);
        });

        return back()->with('success', "Added {$data['quantity']} to {$inventory->name}.");
    }
    /*
     * For the archiving the items for it just incase the user want to reuse the item again
     */
    public function archive(){
        return ;
    }
}
