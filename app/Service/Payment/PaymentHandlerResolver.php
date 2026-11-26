<?php


namespace App\Service\Payment;

use App\Exceptions\PosException;
use App\Models\PaymentMethod;

class PaymentHandlerResolver
{
    /** @param iterable<PaymentHandler> $handlers ordered: specific first, fallback last */
    public function __construct(private iterable $handlers)
    {
    }

    public function resolve(PaymentMethod $method): PaymentHandler
    {
        foreach ($this->handlers as $handler) {
            if ($handler->supports($method)) {
                return $handler;
            }
        }

        throw new PosException("No handler for payment method {$method->name}.");
    }
}
