<?php


namespace App\Exports;

use App\Models\Customer;
use App\Models\User;
use App\Exports\Queries\InventoryQuery;
use App\Exports\Queries\SalesQuery;
use App\Exports\Queries\TrendingItemsQuery;
use Carbon\CarbonImmutable;

class ReportDataBuilder
{
    public function __construct(
        private SalesQuery $sales,
        private InventoryQuery $inventory,
        private TrendingItemsQuery $trending,
    ) {}

public function build(ReportFilter $filter): ReportData
{
    $transactions = $this->sales->rows($filter);
    $inventory = $this->inventory->rows();
    [$scope, $customerFilter] = $this->describe($filter);

    return new ReportData(
        filter: $filter,
        scope: $scope,
        customerFilter: $customerFilter,
        generatedAt: CarbonImmutable::now(),
        transactions: $transactions,
        salesKpis: $this->sales->kpis($transactions),
        inventory: $inventory,
        inventoryKpis: $this->inventory->kpis($inventory),
        trending: $this->trending->top($filter),
    );
}

/** @return array{0: string, 1: string} */
private function describe(ReportFilter $filter): array
{
    if ($filter->type === 'customer') {
        $name = Customer::query()->whereKey($filter->id)->value('name') ?? 'Unknown';

        return ["Customer Report: {$name}", $name];
    }

    if ($filter->type === 'user') {
        $name = User::query()->whereKey($filter->id)->value('name') ?? 'Unknown';

        return ["User Report: {$name}", 'All Customers (Unfiltered)'];
    }

    return ['Overall Business Summary (All Customers)', 'All Customers (Unfiltered)'];
}
}
