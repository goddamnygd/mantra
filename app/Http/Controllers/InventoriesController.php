<?php

namespace App\Http\Controllers;

use App\Http\Requests\RestockInventoriesRequest;
use App\Http\Requests\StoreInventoryRequest;
use App\Http\Resources\InventoryResource;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\Supplier;
use App\Models\Product;
use App\Service\CreateInventoryService;
use App\Service\InventorySummaryService;
use App\Service\RestockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoriesController extends Controller
{
    public function index(Request $request, InventorySummaryService $summary): Response
    {
        $filters = $request->only(['search', 'category_id', 'status']);

        $inventories = Inventory::query()
            ->with(['product:id,name,sku', 'category:id,name', 'supplier:id,name'])
            ->search($filters['search'] ?? null)
            ->inCategory(isset($filters['category_id']) ? (int)$filters['category_id'] : null)
            ->stockStatus($filters['status'] ?? null)
            ->latest('date_added')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('inventory/index', [
            'inventories' => InventoryResource::collection($inventories),
            'summary' => $summary->summary(),
            'filters' => $filters,
            'categories' => Category::where('is_active', true)->get(['id', 'name']),
            'suppliers' => Supplier::where('is_active', true)->get(['id', 'name']),
            'products' => Product::get(['id', 'name', 'sku', 'category_id']),
        ]);
    }

    public function store(
        StoreInventoryRequest $request,
        CreateInventoryService $creator,
    ): RedirectResponse
    {
        $inventory = $creator->create(
            $request->validated(),
            $request->file('image'),
            $request->user()->id,
        );

        return back()->with('success', "{$inventory->name} added to inventory.");
    }

    public function restock(
        RestockInventoriesRequest $request,
        Inventory $inventory,
        RestockService $restocks,
    ): RedirectResponse
    {
        $restocks->restock($inventory, $request->validated(), $request->user()->id);

        return back()->with('success', "{$inventory->name} restocked successfully.");
    }
}
