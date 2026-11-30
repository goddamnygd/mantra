<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class roleRequest extends FormRequest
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
            //to determine whether it is admin or employee has been created at this role
            'name' => ['required', 'string', 'max:255'],
            'admin' => ['required', 'boolean'],
            'employee' => ['require', 'boolean']
        ];
    }
}
