import { Donut } from '@/components/dashboard/donut';
import { Panel } from '@/components/dashboard/panel';
import { peso, pesoExact } from '@/lib/inventory-utils';
import type { CategorySales } from '@/types/dashboard';

const COLORS = ['#2f6db5', '#facc15', '#22c55e'];

// Sales split between the top categories
export function CategoryPanel({ categories }: { categories: CategorySales[] }) {
    const slices = categories.map((c, index) => ({
        label: c.name,
        value: c.revenue,
        color: COLORS[index % COLORS.length],
    }));
    const total = slices.reduce((sum, slice) => sum + slice.value, 0);

    const percent = (value: number) =>
        total > 0 ? Math.round((value / total) * 100) : 0;

    return (
        <Panel
            title="Sales by Category"
            subtitle="Top 3 categories in the selected range"
        >
            {slices.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                    No sales in this date range.
                </p>
            ) : (
                <>
                    <div className="flex flex-wrap items-center justify-center gap-6">
                        {/* Ring chart */}
                        <Donut
                            slices={slices}
                            centerTop={peso.format(total)}
                            centerBottom="Top 3 sales"
                        />

                        {/* Legend: category, share, value */}
                        <ul className="grid min-w-48 flex-1 gap-3 text-sm">
                            {slices.map((slice) => (
                                <li
                                    key={slice.label}
                                    className="flex items-center gap-3"
                                >
                                    <span
                                        className="h-3 w-3 shrink-0 rounded-sm"
                                        style={{ backgroundColor: slice.color }}
                                    />
                                    <span className="flex-1 truncate">
                                        {slice.label}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {percent(slice.value)}%
                                    </span>
                                    <span className="w-24 text-right text-xs font-medium">
                                        {pesoExact.format(slice.value)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Biggest category note */}
                    {total > 0 && (
                        <p className="mt-5 border-t border-border pt-3 text-xs text-muted-foreground dark:border-white/10">
                            {slices[0].label} leads with {percent(slices[0].value)}%
                            of the top 3 sales
                        </p>
                    )}
                </>
            )}
        </Panel>
    );
}
