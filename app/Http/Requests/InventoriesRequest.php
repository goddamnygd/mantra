<?php

namespace App\Http\Requests;

use Hoa\File\File;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class InventoriesRequest extends FormRequest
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
            //
            'product_id' => ['required','exists:product:id'],
            'supplier_id' => ['required','exists:supplier:id'],
            'category_id' => ['required', 'exists:categories:id'],
            'sku' => ['required', 'string','max:100', 'unique:inventories,sku'],
            'name' => ['required','string','max:255'],
            'item_cost' => ['required', 'numeric', 'min:0'],
            'quantity' => ['required', 'integer', 'min:0'],
            'reorder_level' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string'],
            'image' => ['nullable', File::image()->max(10 * 1024)->dimension],
        ];
    }
}
