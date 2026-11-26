<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInventoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            //
            'name'          => ['required', 'string', 'max:255'],
            'sku'           => ['required', 'string', 'max:100', 'unique:products,sku', 'unique:inventories,sku'],
            'stockcode'     => ['nullable', 'string', 'max:100'],
            'price'         => ['required', 'numeric', 'min:0'],
            'item_cost'     => ['required', 'numeric', 'min:0'],
            'quantity'      => ['required', 'integer', 'min:0'],
            'reorder_level' => ['required', 'integer', 'min:0'],
            'description'   => ['nullable', 'string', 'max:1000'],
            'image'         => ['nullable', 'image', 'max:2048'],

            // Category: pick an existing one OR create a new one (one of them is required)
            'category_id'       => ['nullable', 'required_without:new_category_name', 'integer', 'exists:categories,id', 'prohibits:new_category_name'],
            'new_category_name' => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('categories', 'name')->where('is_deleted', false),
            ],

            // Supplier: pick an existing one OR create a new one (both optional)
            'supplier_id'                 => ['nullable', 'integer', 'exists:suppliers,id', 'prohibits:new_supplier_name'],
            'new_supplier_name'           => ['nullable', 'string', 'max:150', 'unique:suppliers,name'],
            'new_supplier_contact_person' => ['nullable', 'string', 'max:150'],
            'new_supplier_contact_number' => ['nullable', 'string', 'max:50'],
        ];
    }
}
