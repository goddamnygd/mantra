<?php


namespace App\Exports;

use Carbon\CarbonImmutable;

final class ReportData
{
    public function __construct(
        public ReportFilter $filter,
        public string $scope,
        public string $customerFilter,
        public CarbonImmutable $generatedAt,
        public array $transactions,
        public array $salesKpis,
        public array $inventory,
        public array $inventoryKpis,
        public array $trending,
    ) {}

/** Light payload for the Inertia preview (no full row lists). */
    public function toPreview(): array
    {
        return [
            'scope' => $this->scope,
            'customer_filter' => $this->customerFilter,
            'date_from' => $this->filter->from->toDateTimeString(),
            'date_to' => $this->filter->to->toDateTimeString(),
            'generated_at' => $this->generatedAt->toDateTimeString(),
            'sales_kpis' => $this->salesKpis,
            'inventory_kpis' => $this->inventoryKpis,
            'trending' => $this->trending,
        ];
    }
}
