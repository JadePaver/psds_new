<?php

namespace App\Http\Requests\Operator;

use Illuminate\Foundation\Http\FormRequest;

class UpdateItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isOperator();
    }

    public function rules(): array
    {
        return [
            'name'                  => 'required|string|max:255',
            'description'           => 'nullable|string',
            'year'                  => 'required|integer|min:2000|max:2100',
            'office_id'             => 'required|exists:offices,id',
            'quantity'              => 'required|integer|min:0',
            'quantity_delivered'    => 'required|integer|min:0',
            'quantity_requested'    => 'required|integer|min:0',
            'quantity_distributed'  => 'required|integer|min:0',
        ];
    }
}
