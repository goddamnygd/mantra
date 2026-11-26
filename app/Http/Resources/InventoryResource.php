<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'sku'           => $this->sku,
            'name'          => $this->name,
            'category'      => $this->category?->name,
            'supplier'      => $this->supplier?->name,
            'image_path'    => $this->image_path,
            'quantity'      => $this->quantity,
            'reorder_level' => $this->reorder_level,
            'item_cost'     => $this->item_cost,
            'date_added'    => $this->date_added?->format('Y-m-d'),
            'stock_status'  => $this->stock_status,
        ];
    }
}
