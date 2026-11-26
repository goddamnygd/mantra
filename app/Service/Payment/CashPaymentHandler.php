<?php


namespace App\Service\Payment;

use App\Models\PaymentMethod;


class CashPaymentHandler implements PaymentHandler
{

    public function supports(PaymentMethod $method): bool
    {
        return strtolower($method->name) === 'cash';
    }

    public function process(PaymentMethod $method, string $amount, array $meta = []): string
    {
        // Cash may be over-tendered; change is computed at checkout.
        return $amount;
    }
}
