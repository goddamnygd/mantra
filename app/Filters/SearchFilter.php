<?php


namespace App\Filters;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;

class SearchFilter implements AuditLogFilter
{
    private const DATE_FORMAT = 'd-m-Y';

    public function apply(Builder $query, array $criteria): Builder
    {
        $term = $criteria['search'] ?? null;

        if (! is_string($term) || $term === '') {
            return $query;
        }

        // Escape LIKE wildcards so "%" or "_" typed by the user are treated literally.
        $like = '%'.addcslashes($term, '\\%_').'%';
        $date = $this->parseDate($term);

        return $query->where(function (Builder $q) use ($like, $date): void {
            $q->where('action', 'like', $like)
                ->orWhereHas('user', function (Builder $user) use ($like): void {
                    $user->where('name', 'like', $like)
                        ->orWhere('first_name', 'like', $like)
                        ->orWhere('last_name', 'like', $like);
                });

            if ($date !== null) {
                $q->orWhereDate('created_at', $date);
            }
        });
    }

    private function parseDate(string $term): ?string
    {
        if (! Carbon::hasFormat($term, self::DATE_FORMAT)) {
            return null;
        }

        return Carbon::createFromFormat('!'.self::DATE_FORMAT, $term)->toDateString();
    }
}
