<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStockAlertSettingRequest extends FormRequest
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
            'low_stock_enabled' => ['required', 'boolean'],
            'out_of_stock_enabled' => ['required', 'boolean'],
            'default_reorder_level' => ['required', 'integer', 'min:0', 'max:100000'],
        ];
    }
}
