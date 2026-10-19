<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class inventoryRequest extends FormRequest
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
        return [
            //
            'product_id'=> ['nullable','integer','exists:product,id'],
            'supplier_id'=> ['nullable','integer','exists:supplier,id'],
            'sku'=> ['required','string','max:100','unique:inventories,sku'],
            'name'=> ['required','string','max:100'],
            'item_cost'=> ['required','numeric','min:0'],
            'quantity'=> ['required','integer','min:0'],
            //this part in image_how much is quality mb per pixel this is my next task
            'image_path'=> ['nullable','image',''],
            'description'=> ['nullable','string','max:2000'],
            'reorder_level'=> ['required','integer','min:0'],
            'category_id'=> ['nullable','integer','exists:categories,id'],
        ];
    }
}
