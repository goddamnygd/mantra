<?php


namespace App\Exports;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

final class ReportFilter
{
    public function __construct(
        public CarbonImmutable $from,
        public CarbonImmutable $to,
        public ?string $type = null,
        public ?int $id = null,
    ) {}

    public static function make(?string $from, ?string $to, ?string $type, ?int $id): self
    {
        $now = CarbonImmutable::now();

        return new self(
            $from ? CarbonImmutable::parse($from)->startOfDay() : $now->startOfMonth(),
            $to ? CarbonImmutable::parse($to)->endOfDay() : $now->endOfDay(),
            $id ? $type : null,
            $type ? $id : null,
        );
    }

    /** Applies date + user/customer filter to any query that has the transactions table. */
    public function applyTo(Builder $query, string $table = 'transactions'): Builder
    {
        return $query
            ->whereBetween("$table.created_at", [$this->from, $this->to])
            ->when($this->type === 'customer', fn ($q) => $q->where("$table.customer_id", $this->id))
            ->when($this->type === 'user', fn ($q) => $q->where("$table.user_id", $this->id));
    }

}
