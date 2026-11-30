import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { dashboard } from '@/routes';
import type { DashboardFilters } from '@/types/dashboard';

// Reload the dashboard with a new date range
function load(query: Record<string, string>) {
    router.get(dashboard.url(), query, {
        preserveScroll: true,
        preserveState: true,
    });
}

// 7 days / 30 days / custom date range
export function RangeFilter({ filters }: { filters: DashboardFilters }) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);
    const { errors } = usePage().props;
    const error = errors?.from ?? errors?.to ?? errors?.days;
    const valid = from !== '' && to !== '' && from <= to && to <= filters.maxDate;

    const apply = (event: FormEvent) => {
        event.preventDefault();

        if (valid) {
            load({ from, to });
        }
    };

    return (
        <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
                {(['7', '30'] as const).map((days) => (
                    <Button
                        key={days}
                        type="button"
                        size="sm"
                        variant={filters.preset === days ? 'default' : 'outline'}
                        aria-pressed={filters.preset === days}
                        onClick={() => load({ days })}
                    >
                        {days} days
                    </Button>
                ))}

                <form onSubmit={apply} className="flex flex-wrap items-center gap-2">
                    <Input
                        type="date"
                        aria-label="From date"
                        className="h-8 w-38 text-xs"
                        value={from}
                        max={to || filters.maxDate}
                        onChange={(e) => setFrom(e.target.value)}
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <Input
                        type="date"
                        aria-label="To date"
                        className="h-8 w-38 text-xs"
                        value={to}
                        min={from}
                        max={filters.maxDate}
                        onChange={(e) => setTo(e.target.value)}
                    />
                    <Button
                        type="submit"
                        size="sm"
                        variant={filters.preset === 'custom' ? 'default' : 'outline'}
                        disabled={!valid}
                    >
                        Apply
                    </Button>
                </form>
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
