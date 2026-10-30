<?php

namespace App\Http\Controllers;
use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\Inventory;
use App\Http\Requests\InventoriesRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoriesController extends Controller
{
    //
    public function index(Request $request){
        $inventories = Inventory::with(['product_id:name', 'category:id,name'])
            ->when($request->search, function ($query, $search){
            $query->where(function ($q) use($search){
               $q->where('name', 'like', "%{$search}%")
                   ->orWhere('sku', 'like', "%{$search}%");
            });
        })->latest('date_added')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('',[
            'inventories' => $inventories,
            'filters' => $request->only('search')
            ]);
    }

    public function create(): Response
    {
        return Inertia::render('', [
            'products' => Product::orderby('name')->get(['id','name']),
            'suppliers' => Supplier::orderby('name')->get(['id', 'name']),
            'categories' => Category::orderby('name')->get(['id', 'name'])
        ]);
    }

    public function store(InventoriesRequest $request): RedirectResponse
    {
        $data = $request->validate();

        if ($request->hasFile('image')){
            $data['image_path'] = $request->file('image')->store('inventories', 'public');
        }
        unset($data['image'], $data['remove_image']);
        $data['added_by'] = $request->user()->id;
        $data['date_added'] = \Symfony\Component\Clock\now();

        Inventory::create($data);

        return redirect()->route('inventories.index')->with('success', 'Inventory has been added');
    }

    public function update(){

    }

    public function archive(): Response
    {
        $inventories = Inventory::onlyTrashed()
            ->with([''])
            ->latest('')
            ->paginate(15);

        return Inertia::render('inventories.index', [
           'inventories' => $inventories
        ]);
    }

    public function restoreItem(int $id): RedirectResponse
    {
        Inventory::onlyTrashed()->findorFail($id)->restore();
        return back()->with('success', 'item restored');
    }
}
