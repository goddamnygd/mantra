<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInventoriesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $inventories = $this->route('inventory');
        return [
            //
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['required', 'string', 'max:100',
                Rule::unique('inventories', 'sku')->ignore($inventories->id),
                Rule::unique('products','sku')->ignore($inventories->product_id),
                ],
            'category_id' => ['required', Rule::exists('categories', 'id')->where(fn($q) => $q->where('is_active', true)->where('is_archive'))],
            'supplier_id' => ['nullable', 'exists:supplier,id'],
            'item_cost' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'min:0'],
            'image' => ['nullable', 'image', 'max:2048'],
            //quantity is based on if its low stock, out of stock, restock, in stock

        ];
    }
}
