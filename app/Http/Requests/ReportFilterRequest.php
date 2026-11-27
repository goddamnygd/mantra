<?php

namespace App\Http\Requests;

use App\Exports\ReportFilter;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReportFilterRequest extends FormRequest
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
            'type' => ['nullable', Rule::in(['user', 'customer']), 'required_with:id'],
            'id' => [
                'nullable',
                'integer',
                'required_with:type',
                Rule::when($this->input('type') === 'customer', ['exists:customers,id']),
                Rule::when($this->input('type') === 'user', ['exists:users,id']),
            ],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
        ];
    }

    public function toFilter(): ReportFilter
    {
        return ReportFilter::make(
            $this->input('date_from'),
            $this->input('date_to'),
            $this->input('type'),
            $this->filled('id') ? (int) $this->input('id') : null,
        );
    }
}
