<?php

namespace App\Filters;

use Illuminate\Database\Eloquent\Builder;

interface AuditLogFilter
{
    public function apply(Builder $query, array $criteria): Builder;
}
