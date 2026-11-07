<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreInventoriesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Either pick an existing product...
            'product_id' => [
                'nullable',
                'required_without:new_product',
                'exists:products,id',
                // same product from the same supplier should be restocked, not added twice
                Rule::unique('inventories', 'product_id')
                    ->where(fn ($q) => $q->where('supplier_id', $this->input('supplier_id'))),
            ],

            // ...or create a new one on the spot
            'new_product' => ['nullable', 'array'],
            'new_product.name' => ['required_with:new_product', 'string', 'max:255'],
            'new_product.sku' => ['required_with:new_product', 'string', 'max:100', 'unique:products,sku'],
            'new_product.price' => ['required_with:new_product', 'numeric', 'min:0'],
            'new_product.category_id' => ['required_with:new_product', 'exists:categories,id'],

            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
            'item_cost' => ['required', 'numeric', 'min:0'],
            'reorder_level' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:1000'],
            'image' => ['nullable', 'image', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'product_id.unique' => 'This product is already in inventory for that supplier. Use Restock to add more units.',
        ];
    }
}
