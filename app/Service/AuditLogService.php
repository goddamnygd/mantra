<?php


namespace App\Service;

use App\Filters\AuditLogFilter;
use App\Models\AuditLog;
use Illuminate\Pagination\LengthAwarePaginator;

class AuditLogService
{
    public function __construct(private iterable $filters)
    {
    }

    public function paginate(array $criteria, int $perPage = 6): LengthAwarePaginator
    {
        $query = AuditLog::query()->with('user');

        foreach ($this->filters as $filter) {
            $query = $filter->apply($query, $criteria);
        }

        return $query
            ->latest('created_at')
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }
}
