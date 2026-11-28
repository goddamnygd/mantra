<?php


namespace App\Service;

use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class CreateInventoryService
{
    public function __construct(private StockAlertService $alerts) {}

    public function create(array $data, ?UploadedFile $image, int $userId): Inventory
    {
        return DB::transaction(function () use ($data, $image, $userId) {
            // 1. Category: use the chosen one, or create it from the typed name
            $categoryId = $data['category_id'] ?? null;

            if (! empty($data['new_category_name'])) {
                $categoryId = Category::create([
                    'name'       => $data['new_category_name'],
                    'is_active'  => true,
                    'is_deleted' => false,
                ])->id;
            }

            // 2. Supplier: use the chosen one, or create it from the typed details
            $supplierId = $data['supplier_id'] ?? null;

            if (! empty($data['new_supplier_name'])) {
                $supplierId = Supplier::create([
                    'name'           => $data['new_supplier_name'],
                    'contact_person' => $data['new_supplier_contact_person'] ?? null,
                    'contact_number' => $data['new_supplier_contact_number'] ?? null,
                    'is_active'      => true,
                    'created_by'     => $userId,
                    'updated_by'     => $userId,
                ])->id;
            }

            // 3. Product
            $product = Product::create([
                'name'        => $data['name'],
                'sku'         => $data['sku'],
                'stockcode'   => $data['stockcode'] ?? $data['sku'],
                'price'       => $data['price'],
                'category_id' => $categoryId,
                'date_added'  => now(),
            ]);

            // 4. Inventory row linked to all three
            $inventory = Inventory::create([
                'product_id'    => $product->id,
                'supplier_id'   => $supplierId,
                'category_id'   => $categoryId,
                'sku'           => $data['sku'],
                'name'          => $data['name'],
                'item_cost'     => $data['item_cost'],
                'quantity'      => $data['quantity'],
                'reorder_level' => $data['reorder_level'],
                'description'   => $data['description'] ?? null,
                'image_path'    => $image?->store('inventory', 'public'),
                'added_by'      => $userId,
                'date_added'    => now(),
            ]);

            // A new item that starts at or below its reorder level also raises an alert
            $this->alerts->notifyIfNeeded($inventory, Inventory::STATUS_IN);

            return $inventory;
        });
    }
}
