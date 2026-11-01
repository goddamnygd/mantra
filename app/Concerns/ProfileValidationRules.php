<?php

namespace App\Concerns;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

trait ProfileValidationRules
{
    /**
     * Get the validation rules used to validate user profiles.
     *
     * @return array<string, array<int, ValidationRule|array<mixed>|string>>
     */
    protected function profileRules(?int $userId = null): array
    {
        return [
            'name' => $this->nameRules(),
            'email' => $this->emailRules($userId),
            'first_name' => $this->nameRules(),
            'last_name' => $this->nameRules(),
            'company_name' => $this->companyNameRules(),
            'company_address' => $this->companyAddressRules(),
            'contact_number' => $this->contactNumberRules(),

        ];
    }

    /**
     * Get the validation rules used to validate user names.
     *
     * @return array<int, ValidationRule|array<mixed>|string>
     */
    protected function nameRules(): array
    {
        return ['required', 'string', 'max:255'];
    }

    /**
     * Get the validation rules used to validate user emails.
     *
     * @return array<int, ValidationRule|array<mixed>|string>
     */
    protected function emailRules(?int $userId = null): array
    {
        return [
            'required',
            'string',
            'email',
            'max:255',
            $userId === null
                ? Rule::unique(User::class)
                : Rule::unique(User::class)->ignore($userId),
        ];
    }
    /**
     * Get the validation rules used contact number
     *
     * @return array<int, ValidationRule|array<mixed>|String>
     */
    protected function contactNumberRules(): array
    {
        return ['required','string', 'max:255'];
    }
    /**
     * Get the validation rules used company name
     *
     * @return array<int, ValidationRule|array<mixed>|String>
     */
    protected function companyNameRules(): array
    {
        return ['required', 'string', 'max:255'];
    }
    /**
     * Get the validation rules used company address
     *
     * @return array<int, ValidationRule|array<mixed>|String>
     */
    protected function companyAddressRules(){
        return ['required','string', 'max:255'];
    }
    /**
     * Get the validation rules used image
     *
     * @return array<int, ValidationRule|array<mixed>|String>
     */



}
