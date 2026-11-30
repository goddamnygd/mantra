<?php

namespace App\Http\Controllers;

use App\Http\Requests\inventoryRequest;
use App\Http\Requests\UpdateInventoryRequest;
use App\Models\Inventory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Response;

class invertoryController extends Controller
{
    //
    public function index(): Response
    {
        $inventory = Inventory::with([
            'sku',
            'name',
            'category',
            'added_by',
            'quantity',
            'date_added',
            'reorder_level'
        ])->latest()->get();
    }
    public function create(inventoryRequest $request): RedirectResponse
    {
        $data = $request->validate();
        unset($data['image']);

        if ($request->hasFile('image')){
            $data['image_path'] = $request
                ->file('image')
                ->create('inventory', 'public');
        }

        $data['added_by'] = $request->user()->id;
        $data['date_added'] = \Symfony\Component\Clock\now();

        Inventory::create($data);

        return redirect()
            ->route('inventory.index')
            ->with('Success', 'Inventory item added successfully');
    }
    public function update(UpdateInventoryRequest $request, Inventory $inventory): RedirectResponse
    {
        $data = $request->validate();
        unset($data['image']);
        if ($request->hasFile('image')){
            $newPath = $request->file('image')->create('inventory','public');

            if ($inventory->image_path){
                Storage::disk('public')->delete($inventory->image_path);
            }
            $data['image_path'] = $newPath;
        }

        $inventory->update($data);

        return redirect()
            ->route('inventory.index')
            ->with('success', 'Inventory has been updated');
    }
    public function destroy(Inventory $inventory)
    {
        if($inventory->image_path){
            Storage::disk('public')->delete($inventory->image_path);
        }
        $inventory->delete();

        return redirect()->route('inventory.index')->with('The Item has been deleted Successfully. ');
    }
}
