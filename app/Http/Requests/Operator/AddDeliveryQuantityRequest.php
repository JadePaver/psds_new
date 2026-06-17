<?php

namespace App\Http\Requests\Operator;

use Illuminate\Foundation\Http\FormRequest;

class AddDeliveryQuantityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isOperator();
    }

    public function rules(): array
    {
        return [
            'quantity_to_add' => 'required|integer|min:1',
            'supplier_name'   => 'required|string|max:255',
            'delivery_date'   => 'required|date|before_or_equal:today',
        ];
    }
}
