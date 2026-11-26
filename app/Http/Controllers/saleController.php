<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Service\RefundService;
use App\Service\SalesService;
use DomainException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class saleController extends Controller
{
    //
    public function __construct(
        private SalesService $sales,
        private RefundService $refunds,
    ) {}

    // GET /sales?period=today&search=...
    public function index(Request $request)
    {
        $period = $request->query('period');
        $period = array_key_exists($period ?? '', config('sales.periods')) ? $period : 'today';
        $search = trim((string) $request->query('search')) ?: null;
        $range  = $this->sales->range($period);

        return Inertia::render('sales/index', [
            'summary'       => $this->sales->summary($range),
            'transactions'  => $this->sales->transactions($range, $search),
            'filters'       => ['period' => $period, 'search' => $search],
            'periods'       => array_keys(config('sales.periods')),
            'refundReasons' => config('sales.refund_reasons'),
        ]);
    }

    // GET /sales/{transaction}  (receipt modal)
    public function show(Transaction $transaction)
    {
        return response()->json($this->sales->receipt($transaction));
    }

    // POST /sales/{transaction}/refund  (refund modal)
    public function refund(Request $request, Transaction $transaction)
    {
        $data = $request->validate([
            'reason' => ['required', Rule::in(config('sales.refund_reasons'))],
        ]);

        try {
            $this->refunds->refund($transaction, $request->user()->id, $data['reason']);
        } catch (DomainException $e) {
            return back()->withErrors(['refund' => $e->getMessage()]);
        }

        return back()->with('success', "{$transaction->reference} refunded.");
    }
}
