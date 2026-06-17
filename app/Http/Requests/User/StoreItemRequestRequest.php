<?php

namespace App\Http\Requests\User;

use App\Models\Item;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreItemRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isEndUser();
    }

    public function rules(): array
    {
        return [
            'item_id'            => 'required|exists:items,id',
            'quantity_requested' => 'required|integer|min:1',
            'reason'             => 'nullable|string|max:1000',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $item = Item::find($this->item_id);
                if (! $item) return;

                $alreadyRequested = (int) $this->user()->itemRequests()
                    ->where('item_id', $this->item_id)
                    ->whereIn('status', ['pending', 'approved'])
                    ->sum('quantity_requested');

                $available = max(0, $item->quantity - $alreadyRequested);

                if ((int) $this->quantity_requested > $available) {
                    $validator->errors()->add(
                        'quantity_requested',
                        "You can only request up to {$available} unit(s). "
                        . "({$item->quantity} assigned, {$alreadyRequested} already requested by you)"
                    );
                }
            },
        ];
    }
}
