<?php

namespace App\Http\Requests\Operator;

use Illuminate\Foundation\Http\FormRequest;

class DispenseItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isOperator();
    }

    public function rules(): array
    {
        return [
            'quantity' => 'required|integer|min:1',
            'notes'    => 'nullable|string|max:1000',
        ];
    }
}
