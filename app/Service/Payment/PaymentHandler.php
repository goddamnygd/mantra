<?php


namespace App\Service\Payment;

use App\Models\PaymentMethod;

interface PaymentHandler
{
    public function supports(PaymentMethod $method): bool;

    /**
     * Validate/process the payment and return the amount actually applied to the cart.
     * Throw PosException when the payment is invalid.
     */
    public function process(PaymentMethod $method, string $amount, array $meta = []): string;
}
