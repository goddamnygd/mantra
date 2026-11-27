<?php

use App\Exports\Sheets\InventorySheet;
use App\Exports\Sheets\SummarySheet;
use App\Exports\Sheets\TransactionsSheet;

return [
    'sheets' => [
        SummarySheet::class,
        TransactionsSheet::class,
        InventorySheet::class
    ],
];
