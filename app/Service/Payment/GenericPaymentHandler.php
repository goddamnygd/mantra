<?php


namespace App\Service\Payment;

use App\Exceptions\PosException;
use App\Models\PaymentMethod;

class GenericPaymentHandler implements PaymentHandler
{
    public function supports(PaymentMethod $method): bool
    {
        return true;
    }

    public function process(PaymentMethod $method, string $amount, array $meta = []): string
    {
        if (empty($meta['reference_no'])) {
            throw new PosException("Reference number is required for {$method->name}.");
        }

        return $amount;
    }
}
